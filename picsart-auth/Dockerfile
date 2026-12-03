FROM node:22-bookworm-slim

WORKDIR /app

# Նախ dependencies (cache-ի համար)
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

COPY backend ./backend
COPY frontend ./frontend
COPY db ./db

ENV NODE_ENV=production
EXPOSE 3001
WORKDIR /app/backend
CMD ["node", "server.js"]
