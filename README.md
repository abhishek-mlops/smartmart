# SmartMart AI

GPU-accelerated retail inventory intelligence platform providing executive dashboards, sales analytics, supplier ratings, low-stock warnings, and an interactive Gemini AI assistant.

## Features

- **Executive Dashboard** — high-level KPIs and business overview
- **Sales Analytics** — sales trends and performance breakdowns
- **Inventory Management** — real-time stock tracking across products
- **Supplier Ratings** — vendor performance scoring
- **Low-Stock Alerts** — automated warnings when inventory needs reordering
- **Demand Forecasting** — predictive sales/demand modeling
- **AI Assistant** — conversational business insights powered by Google Gemini
- **Analytics Engine** — GPU-accelerated data processing (NVIDIA RAPIDS)
- **Reports & Export** — auto-generated PowerPoint reports
- **Cloud Data Backends** — Google BigQuery + Google Cloud Storage integration

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion, lucide-react
**Backend:** Node.js, Express, tsx
**AI / Data:** Google Gemini API (`@google/genai`), Google BigQuery, Google Cloud Storage, RAPIDS analytics (Python)
**Deployment:** Google Cloud Run

## Prerequisites

- Node.js (v18+)
- A Google Gemini API key
- (Optional) Google Cloud credentials for BigQuery / Cloud Storage integration

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and set your keys:
   ```bash
   cp .env.example .env.local
   ```
   At minimum, set:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the app locally**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## Project Structure

```
├── server/                  # Backend services
│   ├── server.ts             # Express server entry point
│   ├── gemini-service.ts      # Gemini AI integration
│   ├── bigquery-service.ts    # BigQuery data layer
│   ├── gcs-service.ts          # Cloud Storage integration
│   ├── forecast-module.ts      # Forecasting logic
│   ├── rapids-analytics.ts     # RAPIDS analytics bridge
│   └── python/                  # Python analytics scripts
├── src/
│   ├── components/           # React views (Dashboard, Sales, Inventory, etc.)
│   ├── data/                 # Static/sample data
│   ├── utils/                # Utilities (e.g., PPTX report generator)
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Scripts

| Command       | Description                          |
|---------------|---------------------------------------|
| `npm run dev` | Run the app in development mode       |
| `npm run build` | Build frontend and backend for production |
| `npm start`   | Start the production server           |
| `npm run clean` | Remove build artifacts and cache    |
| `npm run lint`  | Type-check the project with `tsc`    |

## Notes

This project was scaffolded via Google AI Studio and is intended as a prototype/demo for AI-assisted retail operations tooling.
