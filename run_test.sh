#!/bin/bash

echo "🚀 Product CRUD API - K6 Performance Testing"
echo "=============================================="

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found."
    echo "🔧 You can set up TiDB Cloud connection with: ./setup_tidb.sh"
    echo "📝 Or create .env file manually with your database settings:"
    echo "   DB_HOST=your-tidb-host.tidbcloud.com"
    echo "   DB_PORT=4000"
    echo "   DB_USERNAME=your_username"
    echo "   DB_PASSWORD=your_password"
    echo "   DB_DATABASE=product_db"
    echo ""
    echo "Press Enter to continue after creating .env file..."
    read
fi

# Check database connection (TiDB Cloud or local MySQL)
echo "🔍 Checking database connection..."
echo "💡 Note: For TiDB Cloud, the database will be created automatically when the app starts."
echo "💡 For local MySQL, ensure the database exists and MySQL is running."

# Build the application
echo "🔨 Building the application..."
go build -o product-api main.go
if [ $? -eq 0 ]; then
    echo "✅ Application built successfully"
else
    echo "❌ Failed to build application"
    exit 1
fi

# Start the server in background
echo "🚀 Starting the server..."
./product-api &
SERVER_PID=$!

# Wait for server to start
echo "⏳ Waiting for server to start..."
sleep 3

# Check if server is running
for i in {1..10}; do
    if curl -s http://localhost:3000/health > /dev/null; then
        echo "✅ Server is running on http://localhost:3000"
        break
    else
        echo "⏳ Waiting for server... (attempt $i/10)"
        sleep 2
    fi
    
    if [ $i -eq 10 ]; then
        echo "❌ Server failed to start. Please check the logs."
        kill $SERVER_PID 2>/dev/null
        exit 1
    fi
done

# Run K6 tests
echo ""
echo "🧪 Running K6 Performance Tests..."
echo "=================================="
echo "Test Plan:"
echo "  📝 Create 100 products"
echo "  🔄 Update 20 products"
echo "  🗑️  Delete 10 products"
echo "  📋 Display all remaining products"
echo ""

# Run the simple test
k6 run k6_simple_test.js

# Capture test results
TEST_EXIT_CODE=$?

echo ""
echo "🏁 Test Execution Completed"

# Stop the server
echo "🛑 Stopping the server..."
kill $SERVER_PID 2>/dev/null
wait $SERVER_PID 2>/dev/null
echo "✅ Server stopped"

# Clean up
echo "🧹 Cleaning up..."
rm -f product-api

if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo "🎉 All tests completed successfully!"
else
    echo "❌ Some tests failed. Check the output above for details."
fi

echo ""
echo "📊 Test Summary:"
echo "  - K6 test script: k6_simple_test.js"
echo "  - Server logs: Check terminal output above"
echo "  - Database: product_db (products table)"
echo ""
echo "💡 To run tests again: ./run_test.sh"
echo "💡 To run server manually: go run main.go"
echo "💡 To run K6 test only: k6 run k6_simple_test.js"

