# Amazon Review Writer

Write helpful, high-rated Amazon reviews in your voice. Drop a screenshot, pick a product, rate it, add 1-3 points — done.

---

## Deploy to Vercel (15 min, free)

### Step 1 — Get your Anthropic API Key
1. Go to https://console.anthropic.com
2. Click **API Keys** in the left sidebar
3. Click **Create Key**, name it anything (e.g. "review-writer")
4. Copy the key — you won't see it again

### Step 2 — Put this project on GitHub
1. Go to https://github.com and sign in (create account if needed)
2. Click the **+** button → **New repository**
3. Name it `amazon-review-writer`, set to **Private**, click **Create repository**
4. Click **uploading an existing file**
5. Drag and drop ALL the files from this folder into the upload area
   - Make sure to include: `src/`, `public/`, `package.json`, `next.config.js`, `.gitignore`, `.env.example`
   - Do NOT upload `.env.local` if you created one
6. Click **Commit changes**

### Step 3 — Deploy on Vercel
1. Go to https://vercel.com and sign in with your GitHub account
2. Click **Add New Project**
3. Find and select your `amazon-review-writer` repo → click **Import**
4. Before clicking Deploy, click **Environment Variables**
5. Add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** paste your API key from Step 1
6. Click **Add** then click **Deploy**
7. Wait ~2 minutes → Vercel gives you a URL like `amazon-review-writer.vercel.app`

### Step 4 — Add to your phone home screen
**iPhone (Safari):**
1. Open your Vercel URL in Safari
2. Tap the Share button (box with arrow)
3. Scroll down → tap **Add to Home Screen**
4. Tap **Add** — it appears as an app icon

**Android (Chrome):**
1. Open your Vercel URL in Chrome
2. Tap the 3-dot menu
3. Tap **Add to Home screen** → **Add**

---

## That's it. The app is live.

Your API key stays on Vercel's servers — it's never exposed in the browser.

---

## Local development (optional)
```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your real API key
npm run dev
# Open http://localhost:3000
```
