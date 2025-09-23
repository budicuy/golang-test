#!/bin/bash

echo "🔧 TiDB Cloud Setup Helper"
echo "=========================="

# Check if .env file exists
if [ -f ".env" ]; then
    echo "⚠️  .env file already exists."
    echo "Do you want to overwrite it? (y/N)"
    read -r response
    if [[ ! "$response" =~ ^[Yy]$ ]]; then
        echo "❌ Setup cancelled."
        exit 0
    fi
fi

echo ""
echo "📋 Please provide your TiDB Cloud connection details:"
echo ""

# Get TiDB Cloud connection details
echo -n "🌐 TiDB Host (e.g., gateway01.us-west-2.prod.aws.tidbcloud.com): "
read -r DB_HOST

echo -n "🔌 TiDB Port (usually 4000): "
read -r DB_PORT
DB_PORT=${DB_PORT:-4000}

echo -n "👤 Username: "
read -r DB_USERNAME

echo -n "🔑 Password: "
read -s DB_PASSWORD
echo ""

echo -n "🗄️  Database name (default: product_db): "
read -r DB_DATABASE
DB_DATABASE=${DB_DATABASE:-product_db}

# Create .env file
cat > .env << EOF
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_USERNAME=$DB_USERNAME
DB_PASSWORD=$DB_PASSWORD
DB_DATABASE=$DB_DATABASE
EOF

echo ""
echo "✅ .env file created successfully!"
echo ""
echo "📋 Your configuration:"
echo "   Host: $DB_HOST"
echo "   Port: $DB_PORT"
echo "   Username: $DB_USERNAME"
echo "   Database: $DB_DATABASE"
echo ""
echo "🚀 You can now run the application with: go run main.go"
echo "🧪 Or run the K6 tests with: ./run_test.sh"
