#!/bin/bash

# Test script for Product CRUD API
# Make sure the server is running on localhost:3000

BASE_URL="http://localhost:3000/api/v1"

echo "=== Testing Product CRUD API ==="
echo

# Test health check
echo "1. Testing health check..."
curl -s "$BASE_URL/../health" | jq .
echo
echo

# Test create product
echo "2. Creating a new product..."
PRODUCT_RESPONSE=$(curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Laptop",
    "description": "High-performance laptop for testing",
    "price": 999.99,
    "stock": 10
  }')
echo "$PRODUCT_RESPONSE" | jq .

# Extract product ID from response
PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.data.id')
echo "Created product with ID: $PRODUCT_ID"
echo
echo

# Test get all products
echo "3. Getting all products..."
curl -s "$BASE_URL/products" | jq .
echo
echo

# Test get product by ID
echo "4. Getting product by ID ($PRODUCT_ID)..."
curl -s "$BASE_URL/products/$PRODUCT_ID" | jq .
echo
echo

# Test update product
echo "5. Updating product ($PRODUCT_ID)..."
curl -s -X PUT "$BASE_URL/products/$PRODUCT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Test Laptop",
    "price": 899.99,
    "stock": 15
  }' | jq .
echo
echo

# Test get updated product
echo "6. Getting updated product ($PRODUCT_ID)..."
curl -s "$BASE_URL/products/$PRODUCT_ID" | jq .
echo
echo

# Test delete product
echo "7. Deleting product ($PRODUCT_ID)..."
curl -s -X DELETE "$BASE_URL/products/$PRODUCT_ID" | jq .
echo
echo

# Test get all products after deletion
echo "8. Getting all products after deletion..."
curl -s "$BASE_URL/products" | jq .
echo
echo

echo "=== API Testing Complete ==="

