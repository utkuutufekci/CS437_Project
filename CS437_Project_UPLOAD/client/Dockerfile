FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Vite dev server runs on 5173 by default
# We use --host to allow external access
CMD ["npm", "run", "dev", "--", "--host"]

EXPOSE 5173
