# Evidence

The team's own test payments on Base, each with its payer-signed receipt and an explorer link.
Every one is labeled `selftest`: they test the flow and are not usage.

Check any receipt against the chain:

```bash
cd base && npm ci && node verify-evm-receipt.mjs ../evidence/<date>/<file>-binding.json
```

Exit code 0 means valid, 1 means a check failed, 2 means bad input.

| Date | Network | What | Transaction | Receipt |
|---|---|---|---|---|
| 2026-12-01 | Base Sepolia | SDK selftest: x402Serve + createX402Fetch with a rules policy, 0.01 USDC, PayAI settles, payer-signed receipt | [`0xa89dde53…`](https://sepolia.basescan.org/tx/0xa89dde53b3096abf37c3307942026d0ffef47523f29519aef5e685853ae04cde) | [`2026-12-01/selftest-base-sepolia-binding.json`](2026-12-01/selftest-base-sepolia-binding.json) |
| 2026-12-01 | Base mainnet | SDK selftest: x402Serve + createX402Fetch with a rules policy, 0.01 USDC, PayAI settles, payer-signed receipt | [`0xaa086c5e…`](https://basescan.org/tx/0xaa086c5efae1d50afc7874bd3de68b3af70fae9c998f9a5f937f6b905b804d06) | [`2026-12-01/selftest-base-mainnet-binding.json`](2026-12-01/selftest-base-mainnet-binding.json) |
| 2026-12-01 | Base mainnet | Market selftest: one $0.01 query to nirium-market-base.fly.dev bought by the team; the sale went to the market-only payTo | [`0x8e17c948…`](https://basescan.org/tx/0x8e17c948a2dcf3fff9c7512a2a12a2105c2ff4cf7b52440f8a67f94a20daf5cd) | [`2026-12-01/selftest-base-mainnet-market-binding.json`](2026-12-01/selftest-base-mainnet-market-binding.json) |
| 2026-12-08 | Base Sepolia | Post-quantum receipt selftest: `NiriumPqKeyRegistry` deployed ([`0x1f7fa2e3…`](https://sepolia.basescan.org/tx/0x1f7fa2e38c5f978b4c3b08d952a9c89954b45e3e34e825ace1d7294dbbbee403)), the payer registered its ML-DSA-65 key ([`0x8e1527d9…`](https://sepolia.basescan.org/tx/0x8e1527d9c939515282a1c40d594f3a2a971f15954cc659b1eb8a72cbcb97f262)), paid 0.01 USDC and bound a receipt with `pq`; `verifyReceipt --require-pq` VALID. Altered copies (a flipped `pq` byte, another key, the registered key on an older payment) are INVALID | [`0x7ca77c07…`](https://sepolia.basescan.org/tx/0x7ca77c07121c6bbf30730bdb99743be84e6a4b22504590502b5767ac95614a68) | [`2026-12-08/base-sepolia-pq-binding.json`](2026-12-08/base-sepolia-pq-binding.json) |
| 2026-12-08 | Base mainnet | Post-quantum receipt selftest: `NiriumPqKeyRegistry` deployed ([`0x2bc420c4…`](https://basescan.org/tx/0x2bc420c4094b3264eeb26d077c756cdb127d316b81411ce19076d0c88cbcaeb1), code checked against the artifact), the payer registered its ML-DSA-65 key ([`0x10a79a64…`](https://basescan.org/tx/0x10a79a6412f7426e43ee9749ae7e915b250d85e065902d72e50f7a8b998d14c6)), paid 0.01 USDC of team funds to the team's payTo and bound a receipt with `pq`; `verifyReceipt --require-pq` VALID. Altered copies (a flipped `pq` byte, another key, the registered key on the 1 Dec payment) are INVALID | [`0x5017a8a6…`](https://basescan.org/tx/0x5017a8a6a0f72e1c2c660c12b389ba83ed12178fe93e8d92a2793cce36f3284b) | [`2026-12-08/base-mainnet-pq-binding.json`](2026-12-08/base-mainnet-pq-binding.json) |
| 2026-12-16 | Base Sepolia | Ledger date and comparison selftest: a policy allowed 0.01 USDC and it was paid, and `compareReceipts` finds no difference between the [decision](2026-12-16/allowed-decision.json), the receipt and the transfer. Then a lower limit [refused](2026-12-16/denied-decision.json) the next payment: nothing settled with its nonce, and [`0xab45c8b5…`](https://sepolia.basescan.org/tx/0xab45c8b5f9b9cae7a8eb81963eead0aba4128ebee8d85d4d29437ec905675aa7) dates the refusal to 2026-12-16T19:40:43Z | [`0xd58eb5d5…`](https://sepolia.basescan.org/tx/0xd58eb5d53b31776571231742c82c15f4b82e5293ba29482e9d9778f0910a1cf6) | [`2026-12-16/payment-binding.json`](2026-12-16/payment-binding.json) |

## Listings

Third-party directories that list the Base market. A listing means someone else checked that the endpoint answers; it is not usage, and no payment is counted from it.

| Since | Directory | Entry | Checked |
|---|---|---|---|
| 2026-12-06 | [gold-402](https://github.com/Haustorium12/gold-402) by 24K Labs, a hand-checked x402 directory that probes every paid endpoint for a live 402 before listing and re-checks it every night | [Nirium Base Network Conditions](https://github.com/Haustorium12/gold-402/blob/main/directory/apis.md?plain=1#L471), added in [Haustorium12/gold-402#568](https://github.com/Haustorium12/gold-402/pull/568) | 2026-12-08: still listed in `directory/apis.md`, not in `DEPARTURES.md`; `nirium-market-base.fly.dev/v1/market` answers 402 |

## Merged by other projects

Code for Nirium that another project's maintainer reviewed and merged. A merge is not usage, and no record is counted from it.

| Merged (UTC) | Project | What | Checked |
|---|---|---|---|
| 2026-12-16 | [agentkit-guard](https://github.com/meanusarcanus/agentkit-guard), spending guardrails for Coinbase AgentKit agents | [#3](https://github.com/meanusarcanus/agentkit-guard/pull/3): an optional `onDecision` callback, off by default, that reports every allowed or blocked action, and an [example](https://github.com/meanusarcanus/agentkit-guard/blob/main/examples/signed_decisions.ts) that signs each block and can anchor the record through Nirium Audit Trail. Nirium is only in the example, not in the guard's core | 2026-12-16: merged by the maintainer, both the callback and the example are on `main` |
