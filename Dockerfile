FROM node:20-alpine AS builder
WORKDIR /build

# Copy common lib (needed for file: dependency)
COPY residencial-common-lib/dist/common ./residencial-common-lib/dist/common

# Copy shell project
COPY residencial-shell/ ./residencial-shell/

WORKDIR /build/residencial-shell
RUN npm ci
RUN npx ng build

FROM nginx:alpine
COPY --from=builder /build/residencial-shell/dist/residencial-shell/browser /usr/share/nginx/html
COPY --from=builder /build/residencial-shell/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 4200
