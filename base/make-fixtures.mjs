// Builds test fixtures from a real third-party PayAI settlement on Base mainnet (block 64356193,
// 30-nov-2026, settled through Multicall3). Not ours: it only proves the verifier against the chain.
// The signature cases use a throwaway key generated in memory, never saved.
import { mkdirSync, writeFileSync } from "node:fs";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { contentSha256, STATEMENT_PREFIX, VERSION } from "./verify-evm-receipt.mjs";

const clone = (o) => JSON.parse(JSON.stringify(o));
const record = {
  labels: ["selftest"],
  payment: {
    amount: "1000",
    asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    decimals: 6,
    from: "0x6417804584b589da23a31e98ccd0077812fe2da2",
    locator: { index: 281, kind: "evm-log" },
    network: "eip155:8453",
    to: "0x73fc43d426a89577c7b58f5fee50ec95d4396079",
    tx: "0x1cf6ef8fbe84f00a4e1599639cc01f7b29b8924ed2f32807e1dcc46fe758cf7c",
    x402: {
      nonce: "0xa515b9fa790e20c71b3e582059e582b2e92db36d7e26d7ced33bdd3a16da8852",
      resource: "unknown (third-party tx, test fixture only)",
      scheme: "exact",
    },
  },
  purpose: { note: "verifier test against a third-party PayAI settlement, not ours", ref: "fixture-base-2026-11-30" },
};
const doc = (rec) => ({ version: VERSION, content_sha256: contentSha256(rec), record: rec, network: rec.payment.network });
const withPayment = (patch) => { const r = clone(record); Object.assign(r.payment, patch); return doc(r); };

mkdirSync("fixtures", { recursive: true });
const w = (name, d) => writeFileSync(`fixtures/${name}.json`, JSON.stringify(d, null, 2));

w("payai-ok", doc(clone(record)));
w("payai-bad-index", withPayment({ locator: { index: 280, kind: "evm-log" } }));
w("payai-bad-amount", withPayment({ amount: "1001" }));
w("payai-bad-to", withPayment({ to: "0xc6699d2aada6c36dfea5c248dd70f9cb0235cb63" }));
w("payai-bad-nonce", withPayment({ x402: { ...record.payment.x402, nonce: "0x" + "00".repeat(32) } }));
w("payai-bad-content-sha256", { ...doc(clone(record)), content_sha256: "00" + contentSha256(record).slice(2) });

const acct = privateKeyToAccount(generatePrivateKey());
const signed = doc(clone(record));
signed.agent = { alg: "eip191-secp256k1", key: acct.address, statement: STATEMENT_PREFIX + signed.content_sha256 };
signed.agent.signature = await acct.signMessage({ message: signed.agent.statement });
w("payai-sig-ephemeral", signed);
const tampered = clone(signed);
tampered.record.payment.amount = "1001"; // altered after signing, hash not recomputed
w("payai-sig-tampered", tampered);
const forged = clone(signed);
forged.agent.key = record.payment.from; // claims to be the payer, signed by someone else
w("payai-sig-forged-payer", forged);
console.log(`fixtures written; ephemeral signer ${acct.address}`);
