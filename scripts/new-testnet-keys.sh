#!/usr/bin/env bash
# Creates fresh Base Sepolia keys for this project, outside the repo, readable only by you:
# a payer and a payTo in one env file (viem).
# Prints addresses only, never a secret. Refuses to overwrite existing keys.
# Mainnet keys are NOT made here: make them by hand and fund them with cents.
set -euo pipefail
umask 077
REPO="$(cd "$(dirname "$0")/.." && pwd)"
KEYDIR="${NIRIUM_KEY_DIR:-$HOME/.nirium-keys}"
case "$KEYDIR" in "$REPO"*) echo "refusing: key dir is inside the repo ($KEYDIR)"; exit 2;; esac
mkdir -p "$KEYDIR"; chmod 700 "$KEYDIR"

EVM_ENV="$KEYDIR/base-sepolia.env"
if [ -e "$EVM_ENV" ]; then echo "refusing: $EVM_ENV already exists (delete it yourself if you mean it)"; exit 2; fi

[ -d "$REPO/base/demo/node_modules/viem" ] || (cd "$REPO/base/demo" && npm ci --silent --no-audit --no-fund)
(cd "$REPO/base/demo" && node --input-type=module -e "
import { generatePrivateKey, privateKeyToAccount } from \"viem/accounts\";
import { writeFileSync } from \"node:fs\";
const payer = generatePrivateKey(), payto = generatePrivateKey();
const addr = (k) => privateKeyToAccount(k).address;
writeFileSync(process.argv[1], [
  \"# Base Sepolia TESTNET keys for nirium-base. Never commit, never paste.\",
  \"NIRIUM_EVM_PAYER_KEY=\" + payer,
  \"NIRIUM_EVM_PAYTO_KEY=\" + payto,
  \"NIRIUM_EVM_PAYTO=\" + addr(payto),
  \"\"].join(\"\n\"), { mode: 0o600 });
console.log(\"base-sepolia payer  \" + addr(payer) + \"   <- USDC from faucet.circle.com (Base Sepolia); no ETH needed, PayAI pays the gas\");
console.log(\"base-sepolia payTo  \" + addr(payto));
" "$EVM_ENV")

echo
echo "keys written to $EVM_ENV (mode 600). Use them with:"
echo "  set -a; . $EVM_ENV; set +a"
