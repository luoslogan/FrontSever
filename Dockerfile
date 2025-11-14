# 生产环境 Dockerfile
# 作用: 定义如何构建前端生产环境镜像

# 阶段1: 构建阶段 - 编译和打包前端代码
# 使用Node.js 24 LTS版本 (长期支持版本, 适合生产环境)
FROM node:24-alpine AS builder

WORKDIR /app

# 复制依赖文件 (利用Docker缓存层, 依赖不变时不重新安装)
COPY package.json ./
RUN npm install

# 构建参数: 后端API地址 (从docker-compose.yml传递)
ARG VITE_API_BASE_URL
ARG VITE_API_PREFIX

# 设置环境变量 (构建时使用)
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_API_PREFIX=${VITE_API_PREFIX}

# 复制源代码并构建
COPY . .
RUN npm run build

# 阶段2: 运行阶段 - 使用Nginx提供静态文件服务
FROM nginx:alpine

# 复制构建产物到Nginx目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制Nginx配置文件
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 创建日志目录
RUN mkdir -p /var/log/nginx

# 暴露80端口
EXPOSE 80

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]
