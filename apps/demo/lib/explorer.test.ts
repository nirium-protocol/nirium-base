// Offline tests for the explorer logic. The chain answers are the recorded public Base Sepolia RPC answers
// for one of the team's self-test receipts (base/fixtures/base-sepolia-sdk-selftest-rpc.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classify, verifyReceipt, isChainCheck, reasonKey, stateOf } from "./receipt.ts";
import { readTransaction, formatUnits, rpcFailureOf, BASE_SEPOLIA, BASE_MAINNET } from "./chain.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const recorded = read("../../../base/fixtures/base-sepolia-sdk-selftest-rpc.json");
const receipt = read("../../../evidence/2026-12-01/selftest-base-sepolia-binding.json");
const mainnetReceipt = read("../../../evidence/2026-12-01/selftest-base-mainnet-binding.json");

async function withFetch<T>(impl: (body: { id: number; method: string; params: unknown[] }) => Response | Promise<Response>, fn: () => Promise<T>): Promise<T> {
  const real = globalThis.fetch;
  globalThis.fetch = (async (_url: string, init: RequestInit) => impl(JSON.parse(String(init.body)))) as typeof fetch;
  try { return await fn(); } finally { globalThis.fetch = real; }
}
const recordedRpc = ({ id, method, params }: { id: number; method: string; params: unknown[] }) => {
  const result = method === "eth_chainId" ? recorded.chainId
    : method === "eth_getTransactionReceipt" && String(params[0]).toLowerCase() === recorded.txReceipt.transactionHash.toLowerCase() ? recorded.txReceipt : null;
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), { headers: { "content-type": "application/json" } });
};

test("classify: the network comes from the receipt, and bad input is named", () => {
  const r = classify(JSON.stringify(receipt));
  assert.equal(r.kind === "receipt" ? r.network : null, BASE_SEPOLIA);
  const m = classify(JSON.stringify(mainnetReceipt));
  assert.equal(m.kind === "receipt" ? m.network : null, BASE_MAINNET);
  assert.deepEqual(classify(` ${receipt.record.payment.tx.toUpperCase().replace("0X", "0x")}\n`), { kind: "hash", hash: receipt.record.payment.tx.toLowerCase() });
  assert.deepEqual(classify("{ not json"), { kind: "invalid", reason: "not-json" });
  assert.deepEqual(classify(JSON.stringify(receipt).replace('"amount":', '"amount":"1","amount":')), { kind: "invalid", reason: "ambiguous" });
  assert.deepEqual(classify('{"a":1}'), { kind: "invalid", reason: "not-a-receipt" });
  assert.deepEqual(classify('{"record":{"payment":{"network":"eip155:1"}}}'), { kind: "invalid", reason: "unknown-network" });
  assert.deepEqual(classify("0x1234"), { kind: "invalid", reason: "unrecognized" });
  // A network is one of the list, not any name an object has.
  for (const network of ["constructor", "__proto__", "toString"]) {
    assert.deepEqual(classify(JSON.stringify({ record: { payment: { network } } })), { kind: "invalid", reason: "unknown-network" });
    assert.deepEqual(classify(JSON.stringify({ version: "nirium-decision-v1", network })), { kind: "invalid", reason: "unknown-network" });
  }
  assert.deepEqual(classify(JSON.stringify({ version: "nirium-decision-v1", network: [BASE_SEPOLIA] })), { kind: "invalid", reason: "unknown-network" });
  // A decision is for the network that is checked against its record, whatever else the record holds.
  const d = classify(JSON.stringify({ version: "nirium-decision-v1", network: BASE_SEPOLIA, record: { payment: { network: BASE_MAINNET } } }));
  assert.equal(d.kind === "decision" ? d.network : null, BASE_SEPOLIA);
});

test("a real Base Sepolia receipt is VALID with the shared verifier, checks split receipt / chain", async () => {
  const v = await withFetch(recordedRpc, () => verifyReceipt(receipt));
  assert.equal(v.status, "valid");
  if (v.status !== "valid") return;
  assert.equal(v.checks.length, 18);
  assert.ok(v.checks.some((c) => isChainCheck(c.name)) && v.checks.some((c) => !isChainCheck(c.name)));
  assert.equal(isChainCheck("content_sha256 == sha256(canonical(record))"), false);
  assert.equal(isChainCheck("Transfer.value == payment.amount"), true);
});

test("an altered receiver is INVALID, not a transport problem", async () => {
  const d = structuredClone(receipt);
  d.record.payment.to = "0x000000000000000000000000000000000000dEaD";
  const v = await withFetch(recordedRpc, () => verifyReceipt(d));
  assert.equal(v.status, "invalid");
});

test("an RPC that refuses or limits requests is reported as such, not as an invalid receipt", async () => {
  const blocked = await withFetch(() => new Response("no", { status: 403 }), () => verifyReceipt(receipt));
  assert.deepEqual(blocked, { status: "rpc-error", failure: "blocked" });
  assert.equal(rpcFailureOf(new Error("HTTP request failed.\n\nStatus: 429")), "rate-limited");
  assert.equal(rpcFailureOf(new Error("HTTP request failed.\n\nURL: https://sepolia.base.org")), "unreachable");
  assert.equal(rpcFailureOf(new Error("missing record.payment")), null);
});

test("a log of another contract that only looks like a Transfer does not hide the payment", () => {
  const odd = { ...recorded.txReceipt.logs.find((l: any) => l.topics.length === 3), address: "0x" + "f4".repeat(20), logIndex: "0x1", data: "0x" };
  const v = readTransaction({ ...recorded.txReceipt, logs: [odd, ...recorded.txReceipt.logs] }, BASE_SEPOLIA, receipt.record.payment.tx, null);
  assert.deepEqual(v.transfers.map((x) => x.value), ["10000"]);
});

test("could not check comes from the RPC, never from a text the file carries", async () => {
  const forged = structuredClone(receipt);
  forged.record.payment.to = forged.record.payment.from;
  forged.version = "HTTP request failed. Status: 429";
  assert.equal((await withFetch(recordedRpc, () => verifyReceipt(forged))).status, "invalid");
  // The node knows the network and not this transaction's block yet: nothing failed, nothing is proven.
  const behind = ({ id, method, params }: { id: number; method: string; params: unknown[] }) => method === "eth_chainId" ? recordedRpc({ id, method, params })
    : new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32000, message: "header not found" } }), { headers: { "content-type": "application/json" } });
  assert.equal((await withFetch(behind, () => verifyReceipt(receipt))).status, "incomplete");
  assert.equal((await withFetch(behind, () => verifyReceipt(forged))).status, "invalid");
});

test("a check that did not run is shown as not checked, neither passed nor failed", async () => {
  assert.equal(stateOf({ name: "Transfer.to == payment.to", ok: true }), "pass");
  assert.equal(stateOf({ name: "Transfer.to == payment.to", ok: false }), "fail");
  assert.equal(stateOf({ name: "tx receipt found", ok: false, unchecked: true }), "unchecked");
  // A receipt that names the seller's receipt and the response by hash: neither file is here.
  const sha256 = "ab".repeat(32);
  const doc = { ...receipt, record: { ...receipt.record, seller: { format: "jws", sha256 }, response: { sha256 } } };
  const v = await withFetch(recordedRpc, () => verifyReceipt(doc));
  const checks = "checks" in v ? v.checks.filter((c) => /^(seller|response) /.test(c.name)) : [];
  assert.deepEqual(checks.map(stateOf), ["pass", "pass", "unchecked", "pass", "unchecked"]);
});

test("what the chain alone shows: the USDC Transfer at its block logIndex, and the EIP-3009 nonce", () => {
  const v = readTransaction(recorded.txReceipt, BASE_SEPOLIA, receipt.record.payment.tx, null);
  assert.equal(v.failed, false);
  assert.equal(v.block, Number(BigInt(recorded.txReceipt.blockNumber)));
  assert.equal(v.transfers.length, 1);
  const [x] = v.transfers;
  assert.equal(x.logIndex, receipt.record.payment.locator.index);
  assert.equal(x.from, receipt.record.payment.from.toLowerCase());
  assert.equal(x.to, receipt.record.payment.to.toLowerCase());
  assert.equal(x.value, "10000");
  assert.equal(x.usdc, true);
  assert.deepEqual(v.nonces, [{ authorizer: receipt.record.payment.from.toLowerCase(), nonce: receipt.record.payment.x402.nonce.toLowerCase() }]);
  assert.equal(formatUnits(x.value, 6), "0.01");
});

