# Bot Platform (Project PoC)

Production-ready NestJS platform with **Fastify**, **MongoDB**, and **Redis caching** - inspired by `tagic-bot` with modern scalability improvements.

## 🚀 Production Features

- ⚡ **Fastify** - High-performance HTTP server (2x faster than Express)
- 🗄️ **MongoDB** - With connection pooling and Mongoose ODM
- 🔥 **Redis Caching** - Distributed cache with automatic TTL
- 📊 **Structured Logging** - Pino with correlation IDs
- 🛡️ **Security** - Helmet, CORS, rate limiting, validation
- 📈 **Monitoring** - Health checks, graceful shutdown
- 📚 **API Docs** - Swagger/OpenAPI documentation
- 🎯 **Type Safety** - Full TypeScript with strict mode
- 🐳 **Docker Ready** - Multi-stage builds with non-root user
- ♻️ **Scalable** - Stateless design, horizontal scaling ready

## Getting Started

### Local Development

```bash
# Install dependencies
npm install

# Start in development mode
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod
```

### Docker Compose (Recommended)

```bash
# Start all services (app + MongoDB + Redis)
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Environment Variables

Copy `.env.example` to `.env`:

```env
NODE_ENV=development
PORT=3000
API_GLOBAL_PREFIX=/api
MONGODB_URI=mongodb://localhost:27017/bot-platform
REDIS_HOST=localhost
REDIS_PORT=6379
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

## 📚 API Documentation

When running in development mode, Swagger docs are available at:
- **http://localhost:3000/api/docs**

## 🏗️ Architecture

```
src/
├── _guards/              # Route guards (production, auth, etc.)
├── _interceptors/        # Logging, caching, transform
├── cache/                # Redis cache module
├── common/
│   ├── decorators/       # Custom decorators (CacheTTL, etc.)
│   ├── filters/          # Exception filters
│   ├── middleware/       # Correlation ID, etc.
│   └── utils/            # Pagination, helpers
├── config/               # Configuration with Joi validation
├── database/             # MongoDB connection
├── logger/               # Pino structured logging
├── modules/
│   ├── customers/        # Customer CRUD
│   ├── orders/           # Order CRUD with status filter
│   ├── health/           # Health check endpoints
│   └── swagger/          # API documentation config
└── main.ts               # Bootstrap with graceful shutdown
```

## 📦 Example Modules

### Customers API
- `POST /api/v1/customers` - Create customer
- `GET /api/v1/customers` - List with pagination (cached 1min)
- `GET /api/v1/customers/:id` - Get by ID (cached 5min)
- `PATCH /api/v1/customers/:id` - Update customer
- `DELETE /api/v1/customers/:id` - Delete customer

### Orders API
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders?status=PENDING` - List with filter (cached 30s)
- `GET /api/v1/orders/:id` - Get by ID
- `PATCH /api/v1/orders/:id` - Update order
- `DELETE /api/v1/orders/:id` - Delete order

## 🔧 Production Deployment

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: bot-platform
spec:
  replicas: 3
  selector:
    matchLabels:
      app: bot-platform
  template:
    spec:
      containers:
      - name: app
        image: bot-platform:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        livenessProbe:
          httpGet:
            path: /healthz
            port: 3000
          initialDelaySeconds: 30
        readinessProbe:
          httpGet:
            path: /healthz
            port: 3000
```

### Key Production Considerations

1. **Graceful Shutdown** - Handles SIGTERM/SIGINT properly
2. **Connection Pooling** - MongoDB and Redis optimized
3. **Request Timeouts** - 30s default, configurable
4. **Body Limits** - 1MB default to prevent DoS
5. **Compression** - Gzip/Deflate for responses >1KB
6. **Security Headers** - CSP, HSTS via Helmet
7. **Rate Limiting** - Configurable per endpoint
8. **Correlation IDs** - Request tracing across services

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📊 Monitoring

- **Health Check**: `GET /healthz`
- **Metrics**: Pino JSON logs for aggregation
- **Tracing**: Correlation ID in all logs and responses

## 🤝 Contributing

This project follows the structure of `tagic-bot` while incorporating modern NestJS v10+ patterns and production-ready scalability features.
