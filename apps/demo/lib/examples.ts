// Examples as stories: receipts the team anchored on Nirium's Audit Trail, opened by CID so they go
// through the same gateway fetch and CID recomputation as anything a visitor pastes. All of them are
// the team's own test payments and are labeled that way on the page.
export const STORIES = [
  {
    cid: "QmPFkCiyUXZd9Z6Na8d7WcPYEvxfP1ShRVNZ39ouwfLDUU",
    title: { en: "The first payment on Base mainnet", es: "El primer pago en Base mainnet" },
    text: {
      en: "0.01 USDC on 1 Dec 2026, settled by PayAI with an EIP-3009 authorization; the payer held no ETH. Paid by the team, and every check runs here.",
      es: "0.01 USDC el 1 dic 2026, liquidado por PayAI con una autorización EIP-3009; quien pagó no tenía ETH. Lo pagó el equipo, y aquí corren todas las comprobaciones.",
    },
  },
  {
    cid: "QmQeDGGKVGMT3LkK5qFNrsd4Q7d8NEjJMgsNEHizvaP4ak",
    title: { en: "A sale of the x402 market on mainnet", es: "Una venta del market x402 en mainnet" },
    text: {
      en: "A $0.01 query to Nirium's x402 market for Base network data, on Base mainnet, paid by the team. The payer signed this receipt for that exact transfer, and every check runs here.",
      es: "Una consulta de $0.01 al market x402 de Nirium por datos de la red de Base, en Base mainnet, pagada por el equipo. Quien pagó firmó este recibo para esa transferencia exacta, y aquí corren todas las comprobaciones.",
    },
  },
  {
    cid: "QmW2xgKSKLC1WwkiTgFkQdYmoX1ccCeDTLC2gBTs3J84nd",
    title: { en: "A post-quantum receipt on Base mainnet", es: "Un recibo post-cuántico en Base mainnet" },
    text: {
      en: "A $0.01 payment on Base mainnet on 8 Dec 2026, paid by the team, whose receipt also carries an ML-DSA-65 (NIST FIPS 204) signature. The payer registered that key on chain before paying; your browser checks both.",
      es: "Un pago de $0.01 en Base mainnet el 8 dic 2026, pagado por el equipo, cuyo recibo también lleva una firma ML-DSA-65 (NIST FIPS 204). Quien paga registró esa llave en la cadena antes de pagar; tu navegador revisa las dos cosas.",
    },
  },
  {
    cid: "QmPJKfZ3Cd4nyjSy9WAEg2F6TyAsBozSGY3pQXooQo1i7K",
    title: { en: "A receipt with a post-quantum signature", es: "Un recibo con firma post-cuántica" },
    text: {
      en: "A $0.01 payment on Base Sepolia whose receipt also carries an ML-DSA-65 (NIST FIPS 204) signature. The payer registered that key on chain before paying; your browser checks both. Try to break it.",
      es: "Un pago de $0.01 en Base Sepolia cuyo recibo también lleva una firma ML-DSA-65 (NIST FIPS 204). Quien paga registró esa llave en la cadena antes de pagar; tu navegador revisa las dos cosas. Intenta romperla.",
    },
  },
  {
    cid: "QmPFkCiyUXZd9Z6Na8d7WcPYEvxfP1ShRVNZ39ouwfLDUU",
    edit: "amount",
    title: { en: "An edited receipt", es: "Un recibo editado" },
    text: {
      en: "The first Base mainnet receipt with its amount changed in this page after it was signed. Watch which links break, and why.",
      es: "El primer recibo de Base mainnet con el monto cambiado en esta página después de firmarse. Mira qué líneas se rompen, y por qué.",
    },
  },
  {
    cid: "QmWMvQ8pcAGs2fojuZvUzxj68VvZfdYYpbR8gqL6j9cCi6",
    title: { en: "A receipt from another network", es: "Un recibo de otra red" },
    text: {
      en: "A payment on Solana devnet. This page recognizes it and sends you to the page that checks Solana.",
      es: "Un pago en devnet de Solana. Esta página lo reconoce y te manda a la que comprueba Solana.",
    },
  },
] as const;
