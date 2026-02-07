FROM node:20-alpine

WORKDIR /app

COPY package.json ./

COPY src ./src

RUN apk add --no-cache docker-cli

EXPOSE 8080

CMD ["npm", "run", "start"]
