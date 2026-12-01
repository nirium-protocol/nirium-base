// Base networks Nirium supports. USDC addresses from Circle's official list
// (developers.circle.com/stablecoins/usdc-contract-addresses). The EIP-712 domain is NOT the same on
// both networks: read from the contracts on 30-nov-2026, Base Sepolia USDC answers name "USDC",
// Base mainnet USDC answers name "USD Coin", both version "2". A wrong name makes every signature invalid.
import { base, baseSepolia } from "viem/chains";

export const NETWORKS = Object.freeze({
  "eip155:84532": { chain: baseSepolia, usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", extra: Object.freeze({ name: "USDC", version: "2" }), explorer: "https://sepolia.basescan.org/tx/", mainnet: false },
  "eip155:8453": { chain: base, usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", extra: Object.freeze({ name: "USD Coin", version: "2" }), explorer: "https://basescan.org/tx/", mainnet: true },
});
export const TESTNET = "eip155:84532";
export const MAINNET = "eip155:8453";
export const USDC_DECIMALS = 6;
/** Independent x402 facilitator used by default. Nirium does not run one. */
export const PAYAI_FACILITATOR = "https://facilitator.payai.network";

export function getNetwork(id) {
  const n = NETWORKS[id];
  if (!n) throw new Error(`unsupported network ${id}; use one of ${Object.keys(NETWORKS).join(", ")}`);
  return n;
}

/** "$0.01" or "0.01" -> atomic USDC units as a string. Rejects more than 6 decimals. */
export function dollarsToAtomic(price) {
  const m = /^\$?(\d+)(?:\.(\d{1,6}))?$/.exec(String(price).trim());
  if (!m) throw new Error(`price "${price}" must look like "$0.01" (at most 6 decimals)`);
  const atomic = BigInt(m[1]) * 1_000_000n + BigInt((m[2] ?? "").padEnd(6, "0") || "0");
  if (atomic <= 0n) throw new Error(`price "${price}" must be above zero`);
  return atomic.toString();
}
