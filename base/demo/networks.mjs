// Network table shared by server, client and make-binding.
// USDC addresses: Circle's official page (developers.circle.com/stablecoins/usdc-contract-addresses).
// EIP-712 domain read from the contracts on 30-nov-2026: Base Sepolia name "USDC", Base mainnet
// name "USD Coin", both version "2". It differs per network, so it lives in each row.
import { base, baseSepolia } from "viem/chains";

export const NETWORKS = {
  "eip155:84532": {
    chain: baseSepolia,
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    extra: { name: "USDC", version: "2" },
    explorer: "https://sepolia.basescan.org/tx/",
    mainnet: false,
  },
  "eip155:8453": {
    chain: base,
    usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    extra: { name: "USD Coin", version: "2" },
    explorer: "https://basescan.org/tx/",
    mainnet: true,
  },
};

export const PAYAI_FACILITATOR = "https://facilitator.payai.network";

export function getNetwork(id) {
  const n = NETWORKS[id];
  if (!n) throw new Error(`unsupported network ${id}; use one of ${Object.keys(NETWORKS).join(", ")}`);
  return n;
}
