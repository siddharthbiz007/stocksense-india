# StockSense India

> Smart News. Smarter Trades.

StockSense India is a full-stack AI-powered financial intelligence platform for Indian retail investors trading on NSE and BSE. It turns financial news into actionable intelligence.

## Features

| Feature | Description |
| --- | --- |
| AI News Summarizer | Fetches Indian market news and generates actionable investor bullet points. |
| Second-Order Effect Radar | Analyses direct and ripple-effect impacts of macro events on NSE/BSE companies. |
| Portfolio Impact Alerts | Checks your holdings against current news and returns severity-graded alerts. |
| IV Crush Forecaster | Reviews pre-earnings news sentiment for Nifty F&O stocks with a confidence score. |

## Architecture

```text
stocksense-india/
├── client/          React + Vite + Tailwind CSS
├── server/          Node.js + Express
├── .env.example     Root copy of required backend variables
├── .gitignore
└── README.md
```

## Required API Keys

Create `server/.env` from `server/.env.example`:

```env
OPENAI_API_KEY=your_openai_api_key
NEWS_API_KEY=your_newsapi_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
PORT=5000
```

Never commit `.env` files. They are ignored by Git.

## Running Locally

### Prerequisites

- Node.js 18+
- npm 8+

### Backend

```bash
cd server
cp .env.example .env
npm install
npm start
```

The backend runs on `http://localhost:5000`.

### Frontend

```bash
cd client
cp .env.example .env.local
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Deployment

### Backend on Render

1. Push this repository to GitHub.
2. Create a new Render Web Service.
3. Set the root directory to `server`.
4. Add `OPENAI_API_KEY`, `NEWS_API_KEY`, `ALPHA_VANTAGE_API_KEY`, and `PORT`.
5. Use `npm install` as the build command.
6. Use `npm start` as the start command.

### Frontend on Vercel

1. Import the GitHub repository in Vercel.
2. Set the root directory to `client`.
3. Add `VITE_API_BASE_URL` with your Render backend URL, for example `https://your-app.onrender.com`.
4. Deploy.

## Useful Commands

```bash
cd client && npm run lint
cd client && npm run build
cd server && npm start
```

## Disclaimer

StockSense India is for educational and informational purposes only. It does not constitute financial advice. Always consult a SEBI-registered investment advisor before making trading decisions. Options trading involves significant risk.

## License

MIT
