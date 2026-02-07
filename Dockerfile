FROM node:20-alpine

RUN apk add --no-cache python3 py3-pip git bash

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
