FROM node:20

ENV TZ=America/Caracas

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["node", "index.js"]
