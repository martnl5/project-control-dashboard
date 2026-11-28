FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3000 DATA_DIR=/data
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --chown=node:node server.mjs integrations.mjs sales.mjs bol-followups.mjs affiliate.mjs project-config.mjs push.mjs projects.json ./
COPY --chown=node:node mail.mjs thunderbird-import.mjs mail-console.mjs reports.mjs ./
COPY --chown=node:node public ./public
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
