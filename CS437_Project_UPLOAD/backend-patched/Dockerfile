FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Doesn't need it's own seed, but we can run it just in case if DB is missing
# In production we'd use a shared volume.
CMD ["node", "src/index.js"]

EXPOSE 3001
