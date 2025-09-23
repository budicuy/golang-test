# 🚀 Deployment Guide

## ❌ **Mengapa Vercel Tidak Cocok?**

Vercel adalah platform **serverless** yang dirancang untuk:
- Static sites (React, Next.js, Vue)
- Serverless functions (Node.js, Python)
- **BUKAN** untuk aplikasi Go yang berjalan terus-menerus

Aplikasi Go Fiber Anda membutuhkan:
- Server yang selalu aktif
- Koneksi database persistent
- Port yang tetap

## ✅ **Platform yang Cocok untuk Go API**

### 1. **Railway** (Recommended) 🚂

**Keunggulan:**
- Mudah setup untuk Go apps
- Auto-deploy dari GitHub
- Built-in database support
- Free tier tersedia

**Cara Deploy:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Set environment variables
railway variables set DB_HOST=your-tidb-host.tidbcloud.com
railway variables set DB_PORT=4000
railway variables set DB_USERNAME=your_username
railway variables set DB_PASSWORD=your_password
railway variables set DB_DATABASE=product_db

# Deploy
railway up
```

### 2. **Render** 🎨

**Keunggulan:**
- Free tier untuk Go apps
- Auto-deploy dari GitHub
- Easy environment variables setup

**Cara Deploy:**
1. Push code ke GitHub
2. Connect repo ke Render
3. Set environment variables di dashboard
4. Deploy otomatis

### 3. **Heroku** 🟣

**Keunggulan:**
- Platform yang mature
- Banyak add-ons
- Good documentation

**Cara Deploy:**
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set DB_HOST=your-tidb-host.tidbcloud.com
heroku config:set DB_PORT=4000
heroku config:set DB_USERNAME=your_username
heroku config:set DB_PASSWORD=your_password
heroku config:set DB_DATABASE=product_db

# Deploy
git push heroku main
```

### 4. **DigitalOcean App Platform** 🌊

**Keunggulan:**
- Competitive pricing
- Good performance
- Easy scaling

**Cara Deploy:**
1. Push code ke GitHub
2. Connect ke DigitalOcean App Platform
3. Configure environment variables
4. Deploy

## 🛠️ **Quick Deploy**

Gunakan script helper:
```bash
./deploy.sh
```

## 📋 **Environment Variables yang Diperlukan**

```bash
DB_HOST=your-tidb-host.tidbcloud.com
DB_PORT=4000
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=product_db
PORT=3000  # Akan di-set otomatis oleh platform
```

## 🧪 **Testing Setelah Deploy**

Setelah deploy, test API Anda:

```bash
# Health check
curl https://your-app-url.com/health

# Get products
curl https://your-app-url.com/api/v1/products

# Create product
curl -X POST https://your-app-url.com/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","description":"Test","price":99.99,"stock":5}'
```

## 🚨 **Troubleshooting**

### Error 404
- Pastikan menggunakan platform yang mendukung Go apps
- Check environment variables sudah benar
- Pastikan database connection berhasil

### Database Connection Error
- Pastikan TiDB Cloud credentials benar
- Check firewall settings
- Pastikan database sudah dibuat

### Build Error
- Pastikan semua dependencies ada di go.mod
- Check Go version compatibility
- Pastikan semua files ter-commit

## 💡 **Tips**

1. **Gunakan Railway** untuk kemudahan setup
2. **Test lokal dulu** sebelum deploy
3. **Monitor logs** setelah deploy
4. **Set up monitoring** untuk production
5. **Backup database** secara berkala
