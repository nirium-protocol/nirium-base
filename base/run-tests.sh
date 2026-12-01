#!/usr/bin/env bash
# Runs every fixture against a real third-party PayAI settlement on Base mainnet, prints each check,
# and compares each exit code with the expected one. Exits 1 if any case is unexpected.
cd "$(dirname "$0")"
total=0; ok=0
run() { # fixture, label, expected exit, extra flag
  total=$((total + 1))
  echo; echo "### $1 ($2), expect exit $3"
  node verify-evm-receipt.mjs "fixtures/$1.json" $4
  local code=$?
  if [ "$code" = "$3" ]; then ok=$((ok + 1)); echo "OK exit=$code"; else echo "UNEXPECTED exit=$code"; fi
}
run payai-ok "--no-sig" 0 --no-sig
for f in payai-bad-index payai-bad-amount payai-bad-to payai-bad-nonce payai-bad-content-sha256; do run $f "--no-sig" 1 --no-sig; done
for f in payai-ok payai-sig-ephemeral payai-sig-tampered payai-sig-forged-payer; do run $f "signature required" 1; done
echo; echo "$ok/$total as expected"
[ "$ok" = "$total" ]
