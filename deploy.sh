#!/bin/bash

echo "🚀 Product API - Deployment Helper"
echo "=================================="

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found. Please create it first with your database credentials."
    echo "💡 Use: ./setup_tidb.sh"
    exit 1
fi

echo "📋 Available deployment options:"
echo "1. Railway (Recommended for Go apps)"
echo "2. Render"
echo "3. Heroku"
echo "4. DigitalOcean App Platform"
echo "5. Local testing"
echo ""

read -p "Choose deployment option (1-5): " choice

case $choice in
    1)
        echo "🚂 Deploying to Railway..."
        echo "📝 Steps:"
        echo "1. Install Railway CLI: npm install -g @railway/cli"
        echo "2. Login: railway login"
        echo "3. Initialize: railway init"
        echo "4. Set environment variables:"
        echo "   railway variables set DB_HOST=your-tidb-host"
        echo "   railway variables set DB_USERNAME=your-username"
        echo "   railway variables set DB_PASSWORD=your-password"
        echo "5. Deploy: railway up"
        ;;
    2)
        echo "🎨 Deploying to Render..."
        echo "📝 Steps:"
        echo "1. Push your code to GitHub"
        echo "2. Connect your repo to Render"
        echo "3. Set environment variables in Render dashboard"
        echo "4. Deploy automatically"
        ;;
    3)
        echo "🟣 Deploying to Heroku..."
        echo "📝 Steps:"
        echo "1. Install Heroku CLI"
        echo "2. Login: heroku login"
        echo "3. Create app: heroku create your-app-name"
        echo "4. Set environment variables:"
        echo "   heroku config:set DB_HOST=your-tidb-host"
        echo "   heroku config:set DB_USERNAME=your-username"
        echo "   heroku config:set DB_PASSWORD=your-password"
        echo "5. Deploy: git push heroku main"
        ;;
    4)
        echo "🌊 Deploying to DigitalOcean..."
        echo "📝 Steps:"
        echo "1. Push your code to GitHub"
        echo "2. Connect your repo to DigitalOcean App Platform"
        echo "3. Configure environment variables"
        echo "4. Deploy automatically"
        ;;
    5)
        echo "🏠 Running locally..."
        echo "🔨 Building application..."
        go build -o product-api main.go
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful"
            echo "🚀 Starting server..."
            ./product-api
        else
            echo "❌ Build failed"
            exit 1
        fi
        ;;
    *)
        echo "❌ Invalid option"
        exit 1
        ;;
esac

echo ""
echo "📚 Documentation:"
echo "   - Railway: https://docs.railway.app/"
echo "   - Render: https://render.com/docs"
echo "   - Heroku: https://devcenter.heroku.com/"
echo "   - DigitalOcean: https://docs.digitalocean.com/products/app-platform/"
