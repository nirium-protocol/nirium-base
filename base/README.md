# nirium-base

Pay and charge with x402 on Base, refuse a payment before it is signed, and keep a payer-signed
receipt bound to the exact USDC `Transfer` log.

The chain already shows who paid whom, how much and when. The receipt adds what the chain does
not keep: which order the payment was for and who declared it. Anyone can check it against Base
with a public RPC. Part of [Nirium](https://nirium.xyz). Source, tests and the team's test
payments: [nirium-base](https://github.com/nirium-protocol/nirium-base).

```js
import { x402Serve, createX402Fetch, settlementOf, bindReceipt, verifyReceipt, createRulesPolicy } from "nirium-base";

// Charge for your own API. Runs on your server: Nirium runs nothing in the middle.
app.use(x402Serve({ payTo: "0x...", network: "eip155:84532", routes: { "GET /data": "$0.01" } }));

// Pay, with a policy: a payment it refuses is never signed.
const pay = createX402Fetch({ signer: account, network: "eip155:84532", maxAmountPerPayment: "10000",
  policy: createRulesPolicy({ maxAmount: "10000" }) });
const res = await pay("https://seller.example/data", { headers: { "X-Nirium-Ref": "order-42" } });

// A payer-signed receipt bound to the transfer, and its check against the chain.
const receipt = await bindReceipt({ tx: settlementOf(res).transaction, network: "eip155:84532", ref: "order-42", signer: account });
const { ok } = await verifyReceipt(receipt);
```

`account` is a viem account for the payer's own key. Networks: Base Sepolia (`eip155:84532`) and
Base mainnet (`eip155:8453`, needs `allowMainnet: true`). `x402Serve` needs `express` (4.22.3+ or
5.3.0+) in your app. Settlement is done by PayAI, an independent x402 facilitator.

| Import | What it is |
|---|---|
| `nirium-base` | `x402Serve`, `createX402Fetch`, `settlementOf`, `bindReceipt`, `verifyReceipt`, `createRulesPolicy` |
| `nirium-base/policy` | The pre-sign policy gate (decodes what is about to be signed, asks your policy, signs only on a bound ALLOW) |
| `nirium-base/policy/rules` | A small reference policy engine: max amount, approval line, allowlists |
| `nirium-base/receipt` | `bindReceipt` and `verifyReceipt` on their own, without the Express middleware |
| `nirium-base/decision` | Decision receipts: `bindDecision`, `verifyDecision`, `collectDecisions` (also exported from `nirium-base`) |
| `nirium-base/verify` | The receipt verifier as a library. No Node-only code, so it runs in Node and in the browser |

Check a receipt from the command line:

```bash
npx -p nirium-base nirium-verify-evm receipt.json
```

Exit code 0 means valid, 1 means a check failed, 2 means bad input.

Receipts are tamper-evident, not tamper-proof, and they do not prove that goods or a service
were delivered. Non-custodial: every key stays with whoever pays or receives. No external audit
yet. Report security problems privately: [SECURITY.md](https://github.com/nirium-protocol/nirium-base/blob/main/SECURITY.md).

License: Apache-2.0
