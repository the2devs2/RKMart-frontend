# ---- build the React site
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- serve it with nginx, forwarding /api to the backend service
FROM nginx:stable-alpine
# BACKEND_URL is substituted into the template at container start (see nginx.conf.template)
ENV BACKEND_URL=http://rkmart_backend:3000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
