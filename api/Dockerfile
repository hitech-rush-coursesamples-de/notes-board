FROM node:26
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV GREETING="Notizboard ist online"
EXPOSE 3000
CMD ["node", "server.js"]
