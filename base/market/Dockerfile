# Image for the Base x402 market. Build context: the repository root.
#   fly deploy -c fly.market.toml --remote-only   (from the repository root)
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app/base
# The market uses the nirium-base package from the folder above (file:..).
COPY base/package.json base/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY base/sdk ./sdk
COPY base/policy ./policy
COPY base/verify-evm-core.mjs base/verify-evm-pq.mjs base/verify-evm-seal.mjs base/verify-evm-seller.mjs base/verify-evm-receipt.mjs ./
COPY base/market/package.json base/market/package-lock.json ./market/
WORKDIR /app/base/market
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY base/market/data.mjs base/market/server.mjs base/market/geo.mjs ./
USER node
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server.mjs"]
