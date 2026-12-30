# nirium-base

[![tests](https://github.com/nirium-protocol/nirium-base/actions/workflows/tests.yml/badge.svg)](https://github.com/nirium-protocol/nirium-base/actions/workflows/tests.yml)
[![CodeQL](https://github.com/nirium-protocol/nirium-base/actions/workflows/codeql.yml/badge.svg)](https://github.com/nirium-protocol/nirium-base/actions/workflows/codeql.yml)
[![npm](https://img.shields.io/npm/v/nirium-base.svg)](https://www.npmjs.com/package/nirium-base)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Pay and charge with x402 on Base, refuse a payment before it is signed, and keep a receipt that
says what the payment was for.

The chain already shows who paid whom, how much, and when. A Nirium receipt adds what the chain
does not keep: which order a payment was for and which key declared it, signed by the payer and bound
to one specific USDC `Transfer` log. Anyone can check it against Base with a public RPC and
nothing else from us.

This is [Nirium](https://nirium.xyz) on Base. Nirium started on Stellar; this repo brings the
same receipt format and the same pre-sign policy contract to Base and Base Sepolia. The code is
the EVM code of [`nirium-avalanche`](https://github.com/nirium-protocol/nirium-avalanche) with
Base's network table.

## Try it in 30 seconds

Check one of our own test payments against Base mainnet. You need Node.js 20 or later, and no account or key:

```bash
curl -sO https://raw.githubusercontent.com/nirium-protocol/nirium-base/main/evidence/2026-12-01/selftest-base-mainnet-binding.json
npx -y -p nirium-base nirium-verify-evm selftest-base-mainnet-binding.json
```

It prints one line per check and ends with `RESULT: VALID`. Change the amount inside the file and it ends with
`RESULT: INVALID`. In a browser: [receipt checker](https://nirium.xyz/base/explorer) and
[authorized against paid](https://nirium.xyz/base/compare).

## Status

| Piece | Base Sepolia | Base mainnet |
|---|---|---|
| Receipt verifier (`base/verify-evm-receipt.mjs`) | yes, our selftest receipt | yes, our selftest receipt; fixtures from a third-party payment |
| Pre-sign policy (`base/policy/`) | yes: one payment allowed and paid, the next refused and nothing settled (16 Dec 2026) | not yet |
| Ledger date for a refusal (`base/verify-evm-seal.mjs`) | yes, the refusal above (16 Dec 2026) | not yet |
| Pay and charge library (`base/sdk/`) | yes (selftest, 1 Dec 2026) | yes (selftest, 1 Dec 2026) |
| Post-quantum signature on receipts (ML-DSA-65, `base/pq-registry/`) | yes, registry + one team self-test receipt (8 Dec 2026) | yes, registry + one team self-test receipt (8 Dec 2026) |
| x402 market (`base/market/`) | offline tests | yes, live at nirium-market-base.fly.dev (selftest sale, 1 Dec 2026) |

A row says "yes" only once a settled payment's hash is in [`evidence/`](evidence/README.md).
Every payment there is made by the team to test the flow, labeled `selftest`, and is not usage.
Nothing here has had an external audit.

## One Base detail

The USDC contracts do not share an EIP-712 domain name: Base Sepolia USDC signs as `USDC`,
Base mainnet USDC as `USD Coin` (both version `2`). The name lives in each row of
[`base/sdk/networks.mjs`](base/sdk/networks.mjs); with the wrong one every signature is invalid.

## What is here

| Path | What it does |
|---|---|
| [`docs/payment-binding-v1.md`](docs/payment-binding-v1.md) | The receipt format and what a verifier checks |
| [`docs/decision-receipt-v1.md`](docs/decision-receipt-v1.md) | Decision receipts: a payer-signed record of what the pre-sign policy decided, including payments it refused (DENY, WAIT), which leave nothing on-chain |
| [`docs/receipt-extensions-v1.md`](docs/receipt-extensions-v1.md) | Optional fields both receipts can carry: an attempt id that joins a decision with its payment, refusal codes, the seller's own receipt, a hash of what was received, and payout proofs checked before signing |
| [`vectors/`](vectors/README.md) | Conformance vectors: RFC 8785 canonical form and receipts with the verdict each must get |
| [`base/verify-evm-core.mjs`](base/verify-evm-core.mjs) | Checks a receipt against a USDC `Transfer` log (tx hash + block logIndex), the EIP-3009 `AuthorizationUsed` nonce and the payer's signature. The CLI, `verifyReceipt` and a browser run this file |
| [`base/verify-evm-receipt.mjs`](base/verify-evm-receipt.mjs) | The command line for it |
| [`base/verify-evm-seal.mjs`](base/verify-evm-seal.mjs) | A ledger date for a receipt: checks that a transaction carries its statement, so the record existed by that block. Useful for a refusal, which has no payment on chain |
| [`base/verify-evm-seller.mjs`](base/verify-evm-seller.mjs) | Whether the seller's own x402 receipt (EIP-712) was signed by the address you expect, such as the one that was paid |
| [`base/sdk/compare.mjs`](base/sdk/compare.mjs) | Authorized against paid: puts a decision receipt, its payment receipt and the transfer on chain side by side and lists what differs |
| [`base/sdk/`](base/sdk/README.md) | The library: `x402Serve` to charge, `createX402Fetch` to pay (with an optional policy), `bindReceipt` and `verifyReceipt` |
| [`base/pq-registry/`](base/pq-registry/README.md) | `NiriumPqKeyRegistry`: each payer registers, once, sha-256 of its ML-DSA-65 key, so a receipt's post-quantum signature can be tied to the payer |
| [`base/verify-evm-pq.mjs`](base/verify-evm-pq.mjs) | The post-quantum check: the ML-DSA-65 signature and the payer's registration (block before the payment) |
| [`base/policy/`](base/policy/README.md) | Pre-sign policy: DENY, WAIT, a timeout and every malformed answer sign nothing |
| [`base/market/`](base/market/README.md) | x402 market: Base network conditions (fees, block fill, block time) for $0.01 per query |
| [`base/demo/`](base/demo/README.md) | Reference x402 `exact` payment with PayAI as facilitator, then the receipt |
| [`scripts/`](scripts) | Base Sepolia key setup |
| [`apps/demo/`](apps/demo) | The site at [nirium.xyz/base](https://nirium.xyz/base): the receipt checker and the authorized-against-paid page |
| [`evidence/`](evidence/README.md) | The team's test payments, each with its receipt and explorer link |

## Quick start

```bash
npm install nirium-base
```

```js
import { x402Serve, createX402Fetch, settlementOf, bindReceipt, createRulesPolicy } from "nirium-base";

app.use(x402Serve({ payTo: "0x...", network: "eip155:84532", routes: { "GET /data": "$0.01" } }));

const pay = createX402Fetch({ signer: account, network: "eip155:84532", maxAmountPerPayment: "10000",
  policy: createRulesPolicy({ maxAmount: "10000" }) });
const res = await pay("https://seller.example/data");
const receipt = await bindReceipt({ tx: settlementOf(res).transaction, network: "eip155:84532", ref: "order-42", signer: account });
```

`x402Serve` runs on your server: Nirium runs nothing in the middle and receives nothing.

## Tests

| Suite | Command | Network |
|---|---|---|
| Verifier core (hash against `node:crypto`, EIP-191, the full check on recorded RPC answers, altered fields) | `cd base && npm ci && npm run test:verify` | none |
| Verifier, 10 cases against a real third-party Base mainnet payment | `cd base && npm ci && bash run-tests.sh` | public Base RPC |
| Pre-sign policy | `cd base && npm ci && npm run test:policy` | none |
| Library | `cd base && npm ci && npm run test:sdk` | one test reads the public Base Sepolia RPC |
| Market | `cd base && npm ci && cd market && npm ci && npm test` | none |

CI runs all of them on every pull request. On 25 Dec 2026 they were 112 tests and 10 live cases, all passing.
The verifier fixtures point at a third-party payment
and are labeled as such: they test the verifier, they are not usage of this project.

## Rules this code follows

- Non-custodial: every key belongs to whoever pays or receives. Nirium never holds one.
- Mainnet payments need an explicit opt-in on the client (`NIRIUM_ALLOW_MAINNET=1` or
  `allowMainnet: true`).
- Settlement is done by PayAI, an independent facilitator. Nirium runs no facilitator.
- Receipts are tamper-evident, not tamper-proof: an edited receipt no longer matches its hash or
  its signature. A receipt does not prove that goods or a service were delivered.
- Keys never go in this repo. The key script writes outside it and refuses to run inside it.

## Security

See [SECURITY.md](SECURITY.md). Please report vulnerabilities privately, not in a public issue.

## License

[Apache-2.0](LICENSE). You can use, change and share this code and its docs. When you share them, changed or not, keep the license and the credit in [NOTICE](NOTICE).
