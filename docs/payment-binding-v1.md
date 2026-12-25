# nirium-payment-binding-v1

A receipt that binds a signed statement to one specific on-chain transfer. It is the same document
shape Nirium Audit Trail already uses (`record` + `agent`), so existing Audit Trail verifiers
compute the same hash.

## Document

```json
{
  "version": "nirium-payment-binding-v1",
  "content_sha256": "<sha256 hex of canonical(record)>",
  "record": {
    "labels": ["selftest"],
    "payment": {
      "amount": "10000",
      "asset": "<SPL mint | ERC-20 address>",
      "decimals": 6,
      "from": "<payer wallet>",
      "locator": { "index": 2, "kind": "svm-top-level-ix", "txVersion": 0 },
      "network": "<CAIP-2, e.g. solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1 or eip155:84532>",
      "to": "<payTo wallet>",
      "tx": "<Solana signature | 0x EVM tx hash>",
      "x402": { "nonce": "<Memo text | EIP-3009 nonce>", "resource": "<paid URL>", "scheme": "exact" }
    },
    "purpose": { "note": "<short, no personal data>", "ref": "<order reference>" }
  },
  "agent": {
    "alg": "ed25519-solana | eip191-secp256k1",
    "key": "<payer wallet>",
    "signature": "<base64 | 0x hex>",
    "statement": "nirium-audit-v1:<content_sha256>"
  },
  "network": "<same as record.payment.network>"
}
```

- On EVM, `locator` is `{ "index": <logIndex>, "kind": "evm-log" }`. `logIndex` is the log's index
  within the block, as returned by `eth_getLogs` and transaction receipts.
- `canonical(record)`: keys sorted recursively, no whitespace, strings as `JSON.stringify` writes
  them. Producers build `record` already in that order, so `JSON.stringify(record)` gives the same
  bytes.
- `content_sha256` is the id of the **content**: it covers `record` only. It is not the hash of the file.
  When the document is stored on IPFS, its CID is the id of the **whole file**, signature included: the
  same record signed twice, or written with other spacing, has the same `content_sha256` and another CID.
- Amounts are strings in atomic units (`"10000"` is 0.01 USDC).
- The payer signs. Verifiers require `agent.key == record.payment.from`.

## What a verifier checks

Solana (`getTransaction`, `finalized`, `maxSupportedTransactionVersion: 1`, `jsonParsed`):

1. The transaction exists, is finalized and has no error; its version equals `locator.txVersion`.
2. The top-level instruction at `locator.index` is a Token or Token-2022 `transferChecked`.
3. Its mint, amount and decimals equal the receipt; its authority equals `from`; its destination
   is the associated token account of `to` for that mint and token program.
4. There is one Memo instruction whose text equals `x402.nonce`.
5. The record hash matches `content_sha256`, and `agent.signature` is a valid ed25519 signature by
   `agent.key` over `agent.statement`.

EVM (`eth_getTransactionReceipt`):

1. Status is success and the RPC chain id matches `network`.
2. The log at `locator.index` was emitted by `asset`, is a `Transfer`, and its from, to and value
   equal the receipt. The transaction's own `to` is not used: facilitators may settle in a batch.
3. The same receipt has an `AuthorizationUsed(from, x402.nonce)` log emitted by `asset`.
4. The record hash matches `content_sha256`, and the EIP-191 signer of `agent.statement` is `from`.

### What can be checked without a network

The hash, the payer's signature and the optional fields need only the document. That shows which key declared
the payment and that the record was not edited. It does **not** show that the payment happened: for that,
a verifier must read the transfer from the chain. A result that skipped the chain must say so
(`verifyReceiptDocument` returns `scope: "document"`).

## Optional fields (receipt extensions)

Inside `record`, covered by `content_sha256`, checked when present
([receipt-extensions-v1.md](receipt-extensions-v1.md)); the version string does not change:

- `payment.attempt`: the id of this payment attempt, equal to `intent.attempt` in its decision
  receipt. x402 receipts that name their `x402.resource` (not `"unknown"`) only. `bindReceipt` adds it.
- `seller`: `{ format, sha256 }` of the seller's own signed receipt (x402 Offer and Receipt
  extension), when the seller sent one. Pass it to `bindReceipt({ sellerReceipt })`.
- `response`: `{ sha256 }` of the body the payer received. Pass it as `bindReceipt({ responseBody })`.

`canonical(record)` is RFC 8785 (JCS); values it cannot represent are refused.

## What it does not prove

The chain proves the transfer. The receipt adds which key declared it and what it was for (`purpose`).
It does not prove that the goods or service were delivered.
