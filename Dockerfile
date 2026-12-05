# Stage 1: build the static Astro site
FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG SITE_URL=https://example.invalid
ARG PUBLIC_CONTACT_API_URL=
ARG PUBLIC_CONTRIBUTION_API_URL=
ENV SITE_URL=${SITE_URL}
ENV PUBLIC_CONTACT_API_URL=${PUBLIC_CONTACT_API_URL}
ENV PUBLIC_CONTRIBUTION_API_URL=${PUBLIC_CONTRIBUTION_API_URL}

RUN npm run check
RUN npm run build
RUN npm test

# Stage 2: serve the built site with nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
CMD ["nginx", "-g", "daemon off;"]