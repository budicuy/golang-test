# Product CRUD API

A simple CRUD API for managing products built with Go Fiber, GORM, and MySQL.

## Features

- Create, Read, Update, Delete products
- MySQL database integration with GORM
- Environment variable configuration
- JSON API responses
- Input validation
- Soft delete functionality

## Setup

### Option 1: TiDB Cloud (Recommended)

1. **Install dependencies:**
   ```bash
   go mod tidy
   ```

2. **Set up TiDB Cloud connection:**
   ```bash
   ./setup_tidb.sh
   ```
   Or manually create `.env` file with your TiDB Cloud credentials:
   ```
   DB_HOST=your-tidb-host.tidbcloud.com
   DB_PORT=4000
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_DATABASE=product_db
   ```

3. **Run the application:**
   ```bash
   go run main.go
   ```

### Option 2: Local MySQL

1. **Install dependencies:**
   ```bash
   go mod tidy
   ```

2. **Configure environment variables:**
   - Create `.env` file with local MySQL settings:
     ```
     DB_HOST=localhost
     DB_PORT=3306
     DB_USERNAME=root
     DB_PASSWORD=your_password_here
     DB_DATABASE=product_db
     ```

3. **Create MySQL database:**
   ```sql
   CREATE DATABASE product_db;
   ```

4. **Run the application:**
   ```bash
   go run main.go
   ```

The server will start on `http://localhost:3000`

## API Endpoints

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/products` | Get all products |
| GET | `/api/v1/products/:id` | Get product by ID |
| POST | `/api/v1/products` | Create new product |
| PUT | `/api/v1/products/:id` | Update product |
| DELETE | `/api/v1/products/:id` | Delete product (soft delete) |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check server status |

## Request/Response Examples

### Create Product
```bash
POST /api/v1/products
Content-Type: application/json

{
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 999.99,
  "stock": 10
}
```

### Update Product
```bash
PUT /api/v1/products/1
Content-Type: application/json

{
  "name": "Updated Laptop",
  "price": 899.99
}
```

### Response Format
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "stock": 10,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  },
  "message": "Product created successfully"
}
```

## Project Structure

```
.
├── main.go                 # Application entry point
├── config/
│   └── database.go        # Database configuration
├── models/
│   └── product.go         # Product model and request structs
├── handlers/
│   └── product.go         # Product CRUD handlers
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Testing the API

### Manual Testing

You can test the API using curl, Postman, or any HTTP client:

```bash
# Get all products
curl http://localhost:3000/api/v1/products

# Create a product
curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","description":"Test Description","price":99.99,"stock":5}'

# Get product by ID
curl http://localhost:3000/api/v1/products/1

# Update product
curl -X PUT http://localhost:3000/api/v1/products/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Product","price":149.99}'

# Delete product
curl -X DELETE http://localhost:3000/api/v1/products/1
```

### K6 Performance Testing

Run comprehensive performance tests with K6:

```bash
# Run the complete test suite (creates 100 products, updates 20, deletes 10)
./run_test.sh

# Or run K6 test directly
k6 run k6_simple_test.js
```

The K6 test will:
- ✅ Create 100 products with random data
- 🔄 Update 20 products
- 🗑️ Delete 10 products
- 📋 Display all remaining products
- 📊 Show performance metrics and success rates

