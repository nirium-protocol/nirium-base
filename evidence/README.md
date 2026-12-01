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
