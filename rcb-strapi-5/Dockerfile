FROM node:22-alpine AS build
RUN apk add --no-cache build-base gcc autoconf automake zlib-dev libpng-dev bash vips-dev git python3
WORKDIR /opt/
COPY package.json package-lock.json ./
RUN npm install -g node-gyp \
	&& npm config set fetch-retry-maxtimeout 600000 \
	&& npm ci
ENV PATH=/opt/node_modules/.bin:$PATH
WORKDIR /opt/app
COPY . .
# NODE_ENV erst nach npm ci setzen, sonst fehlen die devDependencies für den Admin-Build.
ENV NODE_ENV=production
RUN npm run build

FROM node:22-alpine
RUN apk add --no-cache vips-dev
ENV NODE_ENV=production
WORKDIR /opt/
COPY --from=build /opt/package.json /opt/package-lock.json ./
RUN apk add --no-cache --virtual .build-deps build-base python3 \
	&& npm ci --omit=dev \
	&& npm cache clean --force \
	&& apk del .build-deps
ENV PATH=/opt/node_modules/.bin:$PATH
USER node
WORKDIR /opt/app
COPY --from=build --chown=node:node /opt/app ./
RUN mkdir -p .tmp public/uploads
EXPOSE 1337
HEALTHCHECK --interval=10s --timeout=5s --start-period=40s --retries=10 \
	CMD ["node", "-e", "fetch('http://127.0.0.1:1337/_health').then((res) => process.exit(res.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["npm", "run", "start"]
