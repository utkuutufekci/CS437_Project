FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Run seeding script on build or start? 
# Better to run it on start to ensure DB is fresh if volume is used
CMD ["sh", "-c", "node src/seed.js && node src/index.js"]

EXPOSE 3000
