FROM node:22-bookworm-slim

WORKDIR /app

RUN mkdir -p /app/node_modules && chown -R node:node /app

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]
