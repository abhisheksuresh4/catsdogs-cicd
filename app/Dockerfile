FROM node:20-alpine
WORKDIR /app
ARG APP_VERSION=v1
ENV APP_VERSION=${APP_VERSION} PORT=3000
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
EXPOSE 3000
USER node
CMD ["node", "server.js"]
