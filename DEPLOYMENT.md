# IntervyoAI Deployment Guide

This guide covers deploying the IntervyoAI backend to HuggingFace Spaces and the frontend to Vercel.

## Architecture Overview

```
┌─────────────────┐     HTTPS      ┌─────────────────────┐
│                 │ ────────────── │                     │
│  Vercel         │                │  HuggingFace Spaces │
│  (Frontend)     │                │  (Backend API)      │
│                 │                │                     │
│  Next.js App    │   API calls    │  FastAPI + Whisper  │
│  React/TS       │ ────────────── │  Docker Container   │
│                 │                │                     │
└─────────────────┘                └─────────────────────┘
```

---

## Part 1: Deploy Backend to HuggingFace Spaces

### Step 1: Create HuggingFace Account

1. Go to [huggingface.co](https://huggingface.co)
2. Sign up or log in
3. Verify your email

### Step 2: Create New Space

1. Click your profile icon → **New Space**
2. Fill in the details:
   - **Space name**: `intervyo-ai-backend` (or your preferred name)
   - **License**: MIT
   - **SDK**: Select **Docker**
   - **Hardware**: CPU basic (free) or upgrade for faster Whisper
   - **Visibility**: Public or Private

3. Click **Create Space**

### Step 3: Prepare Backend Files

Ensure your `backend/` directory contains:

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── models/
│   └── core/
├── Dockerfile
├── requirements.txt
└── .env.example
```

### Step 4: Upload Files to HuggingFace

**Option A: Using Git (Recommended)**

```bash
# Clone your Space repository
git clone https://huggingface.co/spaces/YOUR_USERNAME/intervyo-ai-backend
cd intervyo-ai-backend

# Copy backend files
cp -r /path/to/intervyo_ai/backend/* .

# Commit and push
git add .
git commit -m "Initial deployment"
git push
```

**Option B: Using Web Interface**

1. Go to your Space → **Files** tab
2. Click **Upload files**
3. Upload all files from `backend/` directory
4. Ensure `Dockerfile` is in the root

### Step 5: Configure Space Settings

1. Go to **Settings** tab
2. Under **Repository secrets**, add:
   - No secrets required (runs fully offline)

3. Under **Variables**, optionally add:
   - `DEBUG`: `false`
   - `CORS_ORIGINS`: `https://your-frontend.vercel.app`

### Step 6: Verify Deployment

1. Wait for the Space to build (check **Logs** tab)
2. Once running, test the health endpoint:
   ```
   https://YOUR_USERNAME-intervyo-ai-backend.hf.space/api/health
   ```
3. Expected response:
   ```json
   {"status": "healthy", "version": "1.0.0"}
   ```

### HuggingFace Spaces Dockerfile

The Dockerfile is already configured for HF Spaces:

```dockerfile
# Key points:
# - Uses port 7860 (HF Spaces requirement)
# - Creates non-root user (HF Spaces requirement)
# - Pre-downloads Whisper model for faster startup
# - Includes ffmpeg for audio processing
```

### Troubleshooting HF Spaces

**Build fails**
- Check Logs tab for errors
- Ensure Dockerfile is in root directory
- Verify requirements.txt has no typos

**Out of memory**
- Whisper "small" model needs ~2GB RAM
- Upgrade to paid hardware if needed
- Or use "tiny" model (less accurate)

**Slow cold start**
- First request after idle takes 30-60s
- Whisper model loads on startup
- Consider upgrading hardware

---

## Part 2: Deploy Frontend to Vercel

### Step 1: Prepare Frontend

1. Ensure frontend builds locally:
   ```bash
   cd frontend
   npm run build
   ```

2. Create/update `.env.example`:
   ```env
   NEXT_PUBLIC_API_URL=https://YOUR_USERNAME-intervyo-ai-backend.hf.space
   ```

### Step 2: Push to GitHub

```bash
# Initialize git if needed
cd frontend
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/intervyo-ai-frontend.git
git push -u origin main
```

### Step 3: Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click **Add New** → **Project**
4. Select your `intervyo-ai-frontend` repository
5. Configure:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `.` (or `frontend` if monorepo)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Step 4: Configure Environment Variables

1. In Vercel project settings → **Environment Variables**
2. Add:
   ```
   NEXT_PUBLIC_API_URL = https://YOUR_USERNAME-intervyo-ai-backend.hf.space
   ```
3. Apply to: Production, Preview, Development

### Step 5: Deploy

1. Click **Deploy**
2. Wait for build to complete
3. Your app is live at: `https://your-project.vercel.app`

### Step 6: Configure Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Configure DNS as instructed

---

## Part 3: Connect Frontend to Backend

### Update CORS Settings

In your HuggingFace Space, ensure CORS allows your Vercel domain:

**Option A: Environment Variable**
Add to HF Space variables:
```
CORS_ORIGINS=https://your-project.vercel.app,https://your-custom-domain.com
```

**Option B: Update Backend Code**
In `backend/app/core/config.py`:
```python
CORS_ORIGINS: List[str] = [
    "https://your-project.vercel.app",
    "https://your-custom-domain.com",
    "http://localhost:3000",  # For local dev
]
```

### Test the Connection

1. Open your Vercel deployment
2. Open browser DevTools → Network tab
3. Start an interview and record audio
4. Verify API calls go to HF Spaces backend
5. Check for CORS errors in console

---

## Part 4: Production Checklist

### Security
- [ ] Set `DEBUG=false` in production
- [ ] Configure proper CORS origins
- [ ] Use HTTPS only

### Performance
- [ ] HF Spaces: Consider paid hardware for faster Whisper
- [ ] Vercel: Enable Edge caching for static assets
- [ ] Test cold start times

### Monitoring
- [ ] Check HF Spaces logs regularly
- [ ] Set up Vercel Analytics
- [ ] Monitor API response times

### Updates
```bash
# Update backend
cd backend
git add .
git commit -m "Update"
git push  # Auto-deploys to HF Spaces

# Update frontend
cd frontend
git add .
git commit -m "Update"
git push  # Auto-deploys to Vercel
```

---

## Environment Variables Summary

### Backend (HuggingFace Spaces)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DEBUG` | No | `false` | Enable debug logging |
| `CORS_ORIGINS` | No | `*` | Allowed CORS origins |

### Frontend (Vercel)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | - | Backend API URL |

---

## Cost Estimates

### HuggingFace Spaces
- **Free tier**: CPU Basic, cold starts, rate limits
- **Paid**: Starting at $5/month for dedicated CPU

### Vercel
- **Free tier**: Hobby plan, 100GB bandwidth
- **Pro**: $20/month for commercial use

---

## Alternative Deployments

### Backend Alternatives

**Railway**
```bash
railway login
railway init
railway up
```

**Render**
- Create new Web Service
- Connect GitHub repo
- Set Docker environment

**Google Cloud Run**
```bash
gcloud run deploy intervyo-backend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

### Frontend Alternatives

**Netlify**
```bash
netlify deploy --prod
```

**Cloudflare Pages**
- Connect GitHub repo
- Set build command: `npm run build`
- Set output directory: `.next`
