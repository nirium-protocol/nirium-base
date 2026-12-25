// Offline tests for the drawing: each link is decided by the verifier's checks, and each edit breaks
// the links it should and only those. Chain answers are the recorded public Base Sepolia RPC answers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { verifyReceipt } from "./receipt.ts";
import { readTransaction, BASE_SEPOLIA } from "./chain.ts";
import { links, edit, cachingFetch, withFetch, type Edit } from "./mechanism.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const recorded = read("../../../base/fixtures/base-sepolia-sdk-selftest-rpc.json");
const receipt = read("../../../evidence/2026-12-01/selftest-base-sepolia-binding.json");
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const tx = readTransaction(recorded.txReceipt, BASE_SEPOLIA, recorded.txReceipt.transactionHash, null);

let calls = 0;
const rpc = (async (_url: string, init: RequestInit) => {
  calls++;
  const { id, method, params } = JSON.parse(String(init.body));
  const result = method === "eth_chainId" ? recorded.chainId
    : method === "eth_getTransactionReceipt" && String(params[0]).toLowerCase() === recorded.txReceipt.transactionHash.toLowerCase() ? recorded.txReceipt : null;
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), { headers: { "content-type": "application/json" } });
}) as unknown as typeof fetch;

async function check(doc: any, f: typeof fetch) {
  const v = await withFetch(f, () => verifyReceipt(doc));
  assert.ok(v.status === "valid" || v.status === "invalid", v.status);
  return { status: v.status, links: links(doc, tx, "checks" in v ? v.checks : []) };
}
const by = (r: { links: ReturnType<typeof links> }) => Object.fromEntries(r.links.map((l) => [l.key, l]));
const broken = (ls: ReturnType<typeof links>) => ls.filter((l) => !l.ok).map((l) => l.key).sort();

test("a real receipt: every link passes, and both sides show the same values", async () => {
  const { status, links: ls } = await check(receipt, rpc);
  assert.equal(status, "valid");
  assert.deepEqual(broken(ls), []);
  const by = Object.fromEntries(ls.map((l) => [l.key, l]));
  assert.equal(by.amount.receipt, "0.01 USDC");
  assert.equal(by.amount.chain, "0.01 USDC");
  assert.ok(by.reference.chain && receipt.record.payment.x402.nonce.startsWith(by.reference.chain.slice(0, 6)));
});

test("a transaction the RPC did not answer for is drawn as not checked, not as missing from the chain", async () => {
  const silent = (async (url: string, init: RequestInit) => (JSON.parse(String(init.body)).method === "eth_chainId" ? rpc(url, init) : new Response("busy", { status: 429 }))) as unknown as typeof fetch;
  const v = await withFetch(silent, () => verifyReceipt(receipt));
  assert.equal(v.status, "incomplete");
  const ls = links(receipt, null, "checks" in v ? v.checks : []);
  assert.deepEqual(ls.filter((l) => !l.ok).map((l) => [l.key, l.failed]), [["payer", "not checked"], ["amount", "not checked"], ["destination", "not checked"], ["reference", "not checked"], ["where", "not checked"]]);
});

test("each edit breaks exactly the links it should, with the verifier re-run from cache", async () => {
  const f = cachingFetch(rpc);
  await check(receipt, f);
  const before = calls;
  const expected: Record<Exclude<Edit, "pq">, string[]> = {
    amount: ["amount", "content"],        // the chain moved another amount, and the signature no longer covers it
    destination: ["content", "destination"],
    purpose: ["content"],                 // the chain never had the purpose: only the signature protects it
  };
  for (const [what, keys] of Object.entries(expected)) {
    const { status, links: ls } = await check(edit(receipt, what as Edit), f);
    assert.equal(status, "invalid", what);
    assert.deepEqual(broken(ls), keys, what);
  }
  assert.equal(calls, before, "edits must not ask the RPC again");
});

test("a file with values of another type is drawn as text, and what it says is not shown as the chain's", async () => {
  const odd = async (mutate: (d: any) => void) => { const d = structuredClone(receipt); mutate(d); const r = await check(d, rpc); assert.equal(r.status, "invalid"); for (const l of r.links) assert.equal(typeof l.receipt, "string", l.key); return Object.fromEntries(r.links.map((l) => [l.key, l])); };
  for (const decimals of [0, 1e9, -1, 6.5, "6", null, { a: 1 }]) {
    const { amount } = await odd((d) => { d.record.payment.decimals = decimals; });
    assert.deepEqual([amount.chain, amount.ok, amount.failed], ["0.01 USDC", false, "decimals == 6"], JSON.stringify(decimals));
  }
  const lost = await odd((d) => { d.record.payment.locator.index = 999999; });
  assert.deepEqual([lost.amount.chain, lost.amount.ok, lost.amount.failed], [null, false, "not checked"]);
  // The log next to it is the USDC contract's too, and it moved nothing.
  const next = await odd((d) => { d.record.payment.locator.index = Number(recorded.txReceipt.logs.find((l: any) => l.topics[0] !== TRANSFER).logIndex); });
  assert.deepEqual([next.amount.chain, next.amount.ok], [null, false]);
  assert.equal(lost.where.state, "fail");
  await odd((d) => { d.agent.key = { a: 1 }; });
  await odd((d) => { d.content_sha256 = ["x"]; });
  const real = by(await check(receipt, rpc)).content.chain;
  assert.equal((await odd((d) => { d.content_sha256 = "x computed=0123456789abcdef0123"; })).content.chain, real);
  // Two nonces of the payer in one transaction: the one of this receipt is shown next to it.
  const two = { ...tx, nonces: [{ ...tx.nonces[0], nonce: "0x" + "11".repeat(32) }, ...tx.nonces] };
  const { reference } = Object.fromEntries(links(receipt, two, []).map((l) => [l.key, l]));
  assert.equal(reference.chain, reference.receipt);
});

test("a link passes only when every check behind it ran and passed", async () => {
  const states = (doc: any, checks: any[]) => Object.fromEntries(links(doc, null, checks).map((l) => [l.key, l.state]));
  const v = await withFetch(rpc, () => verifyReceipt(receipt));
  const all = "checks" in v ? v.checks : [];
  assert.deepEqual([...new Set(Object.values(states(receipt, all)))], ["pass"]);
  // Without a signature the payer link fails, and the transfer's sender does not make up for it.
  const { agent, ...unsigned } = receipt;
  const u = await withFetch(rpc, () => verifyReceipt(unsigned));
  assert.equal(states(unsigned, "checks" in u ? u.checks : []).payer, "fail");
  // Take away any one check, or its answer: its link is not checked, never passed and never failed.
  for (const c of all) {
    const without = states(receipt, all.filter((x) => x !== c)), silent = states(receipt, all.map((x) => (x === c ? { ...x, ok: false, unchecked: true } : x)));
    for (const s of [without, silent]) assert.equal(Object.values(s).includes("fail"), false, c.name);
    if (/^(Transfer|EIP-191|content_sha256|agent\.key|AuthorizationUsed|tx status|asset is|decimals|network == eip155)/.test(c.name)) assert.equal(Object.values(silent).filter((s) => s === "unchecked").length, 1, c.name);
  }
});

// ─── A receipt with a post-quantum signature (Base Sepolia, 8-dic-2026) ──────────────
const pqRecorded = read("../../../base/fixtures/base-sepolia-pq-selftest-rpc.json");
const pqReceipt = read("../../../evidence/2026-12-08/base-sepolia-pq-binding.json");
const pqTx = readTransaction(pqRecorded.txReceipt, BASE_SEPOLIA, pqRecorded.txReceipt.transactionHash, null);
const pqRpc = (async (_url: string, init: RequestInit) => {
  const { id, method, params } = JSON.parse(String(init.body));
  const result = method === "eth_chainId" ? pqRecorded.chainId
    : method === "eth_getTransactionReceipt" ? pqRecorded.txReceipt
    : method === "eth_call" && String(params[0]?.to).toLowerCase() === pqRecorded.registry.toLowerCase() && params[0]?.data === pqRecorded.registrationOfData ? pqRecorded.registrationOf
    : null;
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), { headers: { "content-type": "application/json" } });
}) as unknown as typeof fetch;
async function pqCheck(doc: any, f: typeof fetch) {
  const v = await withFetch(f, () => verifyReceipt(doc));
  assert.ok(v.status === "valid" || v.status === "invalid", v.status);
  return { status: v.status, links: links(doc, pqTx, "checks" in v ? v.checks : []) };
}

test("a receipt with pq gets two more links, both passing", async () => {
  const { status, links: ls } = await pqCheck(pqReceipt, pqRpc);
  assert.equal(status, "valid");
  assert.deepEqual(broken(ls), []);
  const by = Object.fromEntries(ls.map((l) => [l.key, l]));
  assert.match(String(by.pqkey.chain), /^block \d+$/);
  assert.ok(by.pqkey.receipt.startsWith("0x4408"));
  assert.equal(by.pqsig.chain, "FIPS 204: valid");
});

test("breaking the pq signature breaks only the pq signature link; receipts without pq have no pq links", async () => {
  const { status, links: ls } = await pqCheck(edit(pqReceipt, "pq"), cachingFetch(pqRpc));
  assert.equal(status, "invalid");
  assert.deepEqual(broken(ls), ["pqsig"]);
  assert.equal(ls.find((l) => l.key === "pqsig")?.chain, "FIPS 204: invalid");
  const plain = await check(receipt, rpc);
  assert.equal(plain.links.some((l) => l.key.startsWith("pq")), false);
  assert.deepEqual(edit(receipt, "pq"), receipt);
});
