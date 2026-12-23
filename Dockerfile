# API server + website for doggodexapp.com, in one container.
FROM node:24-slim
RUN npm install -g pnpm@10.28.0
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile \
      --filter "@workspace/api-server..." --filter "@workspace/doggodex-home..."
RUN NODE_ENV=production PORT=8080 BASE_PATH=/ pnpm --filter @workspace/doggodex-home run build \
 && NODE_ENV=production pnpm --filter @workspace/api-server run build
ENV NODE_ENV=production PORT=8080
EXPOSE 8080
CMD ["node", "--enable-source-maps", "artifacts/api-server/dist/index.mjs"]
