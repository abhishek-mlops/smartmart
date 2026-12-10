<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/cc92d5f1-a783-4a9d-b650-86def064e4db

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Render

1. In Render, create a **Web Service** and connect this GitHub repository.
2. Select the branch you want to deploy. Leave **Root Directory** blank.
3. Use these settings:
   - **Runtime:** Node
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
4. Add `NODE_ENV` with the value `production`. Add `GEMINI_API_KEY` if you want to use the AI assistant.
5. Deploy. The server listens on Render's assigned `PORT` automatically; use `/api/health` as an optional health-check path.

BigQuery and Cloud Storage features require Google Cloud credentials. Without them, the app uses its local data store.
