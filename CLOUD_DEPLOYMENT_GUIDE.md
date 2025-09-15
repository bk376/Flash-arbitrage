# ☁️ Cloud Deployment Guide for Arbitrage Scanner

## 🚀 Free Hosting Options

### **Option 1: Railway (Recommended)**
- **Free Tier**: 500 hours/month, $5 credit
- **Pros**: Easy deployment, automatic scaling, great for Node.js
- **Deployment**: Connect GitHub repo, auto-deploy

### **Option 2: Render**
- **Free Tier**: 750 hours/month
- **Pros**: Reliable, good performance
- **Deployment**: Connect GitHub repo, auto-deploy

### **Option 3: Heroku**
- **Free Tier**: Discontinued (paid only)
- **Alternative**: Railway or Render

## 📋 Deployment Steps

### **Railway Deployment (Recommended)**

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Deploy from GitHub**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your arbitrage repository
   - Railway will auto-detect Node.js

3. **Set Environment Variables**
   ```bash
   POLYGON_RPC=https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM
   PRIVATE_KEY=your_private_key_here
   MIN_PROFIT_USD=0.50
   MAX_GAS_COST_USD=0.20
   NODE_ENV=production
   ```

4. **Deploy**
   - Railway will automatically build and deploy
   - Monitor logs in Railway dashboard

### **Render Deployment**

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Use these settings:
     - **Build Command**: `npm install`
     - **Start Command**: `node src/cloudScanner.js`
     - **Plan**: Free

3. **Set Environment Variables**
   - Same as Railway above

4. **Deploy**
   - Render will build and deploy automatically

## 🔧 Configuration Files

### **railway.json** (for Railway)
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node src/cloudScanner.js",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

### **render.yaml** (for Render)
```yaml
services:
  - type: web
    name: arbitrage-scanner
    env: node
    plan: free
    buildCommand: npm install
    startCommand: node src/cloudScanner.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: MIN_PROFIT_USD
        value: 0.50
      - key: MAX_GAS_COST_USD
        value: 0.20
```

## 📊 Cloud Scanner Features

### **Optimized for 24/7 Operation**
- **Health checks** every 5 minutes
- **Automatic retries** on failures
- **Memory monitoring** and optimization
- **Error tracking** and recovery

### **Cloud-Specific Optimizations**
- **2-second scan intervals** (vs 1 second local)
- **Reduced resource usage** for free tier limits
- **Automatic log rotation**
- **Deployment ID tracking**

### **Monitoring & Alerts**
- **Real-time stats** every minute
- **Uptime tracking**
- **Error count monitoring**
- **Opportunity detection logging**

## 🎯 Expected Performance

### **Free Tier Limitations**
- **Railway**: 500 hours/month (20+ days)
- **Render**: 750 hours/month (31+ days)
- **Memory**: Limited to 512MB-1GB
- **CPU**: Shared resources

### **Optimized Settings**
- **Scan interval**: 2 seconds (vs 1 second)
- **Price updates**: Every 30 seconds
- **Health checks**: Every 5 minutes
- **Log intervals**: Every 1 minute

## 📈 Monitoring Dashboard

### **Real-Time Stats**
```
☁️ CLOUD SCANNER STATS
=====================
🚀 Deployment: railway-abc123
⏱️ Uptime: 2h 15m
🔍 Total scans: 4,050
💎 Opportunities found: 12
🚀 Executions attempted: 8
✅ Successful executions: 6
💰 Total profit: $15.50
❌ Errors: 2
🎯 Last opportunity: USDC/WMATIC (45s ago)
💾 Memory: 45MB
📊 Price cache: 5 pairs
```

## 🔒 Security Considerations

### **Environment Variables**
- **Never commit** private keys to GitHub
- **Use Railway/Render** environment variable settings
- **Rotate keys** regularly
- **Monitor access** logs

### **Network Security**
- **HTTPS only** for all connections
- **RPC endpoint** security
- **Rate limiting** compliance

## 🚀 Quick Deploy Commands

### **Railway CLI (Optional)**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

### **Manual Deployment**
1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy automatically

## 📞 Support & Troubleshooting

### **Common Issues**
- **Memory limits**: Reduce scan frequency
- **Timeout errors**: Increase retry delays
- **RPC limits**: Use multiple RPC endpoints
- **Deployment failures**: Check build logs

### **Monitoring**
- **Railway**: Built-in logs and metrics
- **Render**: Dashboard with logs and metrics
- **Custom**: Add webhook notifications

---

**The cloud scanner is optimized for 24/7 operation on free hosting platforms. It will automatically detect arbitrage opportunities and execute trades while maintaining optimal resource usage.**