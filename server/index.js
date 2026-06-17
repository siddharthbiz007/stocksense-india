const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
// OpenAI is initialised lazily via getOpenAI() below

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const requireEnv = (res, names) => {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length === 0) return true;

  res.status(503).json({
    error: 'Server is missing required environment variables',
    missing,
  });
  return false;
};

// Initialize OpenAI client lazily so the server starts without API keys
let _openai = null;
const getOpenAI = () => {
  if (!_openai) {
    const OpenAI = require('openai');
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _openai;
};

// Helper for generic errors
const handleApiError = (res, error, defaultMessage) => {
  console.error(error);
  res.status(500).json({ error: defaultMessage, details: error.message });
};

// FEATURE 1: AI News Summarizer
app.get('/api/news', async (req, res) => {
  try {
    if (!requireEnv(res, ['NEWS_API_KEY', 'OPENAI_API_KEY'])) return;

    const { category } = req.query; // For sector filters

    // Keywords for Indian market
    const baseKeywords = "NSE OR BSE OR Nifty OR Sensex OR \"Indian stocks\" OR SEBI OR RBI";
    const query = category ? `(${baseKeywords}) AND ${category}` : baseKeywords;

    // Fetch news from Indian sources using NewsAPI
    // Note: Due to NewsAPI free tier limits, we might not be able to restrict easily by domain 
    // unless we use 'domains' param. We'll use the prompt specified domains.
    const indianSources = 'economictimes.indiatimes.com,moneycontrol.com,business-standard.com,livemint.com';
    
    // Fallback: If free tier restricts 'domains', we can just use 'q' and 'country=in' if supported, 
    // but domains is better.
    const newsResponse = await axios.get(`https://newsapi.org/v2/everything`, {
      params: {
        q: query,
        domains: indianSources,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 10,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    const articles = newsResponse.data.articles || [];

    // Process each article through OpenAI
    const summarizedArticles = await Promise.all(articles.map(async (article) => {
      if (!article.title || !article.description) return null;

      try {
        const prompt = `You are an Indian stock market analyst. Summarize this news into exactly 3 actionable bullet points for a retail investor. Each bullet point must be one sentence. Focus on what action a trader should consider.\n\nTitle: ${article.title}\nDescription: ${article.description}`;

        const completion = await getOpenAI().chat.completions.create({
          model: "gpt-4",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
        });

        const bullets = completion.choices[0].message.content.split('\n').filter(b => b.trim().length > 0);

        return {
          id: article.url,
          title: article.title,
          sourceName: article.source.name,
          publishedAt: article.publishedAt,
          url: article.url,
          urlToImage: article.urlToImage,
          summaryBullets: bullets,
          // Extract a ticker symbol if possible, for UI (Mock logic here, ideally use NLP)
          ticker: article.title.match(/\b([A-Z]{3,6})\b/)?.[1] || null 
        };
      } catch (err) {
        console.error(`Error summarizing article: ${article.title}`, err.message);
        return null;
      }
    }));

    // Filter out nulls
    const validArticles = summarizedArticles.filter(a => a !== null);
    res.json({ articles: validArticles });

  } catch (error) {
    handleApiError(res, error, "Failed to fetch and summarize news");
  }
});

// FEATURE 2: Second-Order Effect Radar
app.post('/api/radar', async (req, res) => {
  try {
    if (!requireEnv(res, ['OPENAI_API_KEY'])) return;

    const { event } = req.body;
    if (!event) return res.status(400).json({ error: "Event is required" });

    const prompt = `You are a senior Indian equity analyst. For this market event, list 3 directly impacted NSE or BSE listed companies with reason, then list 5 second-order or ripple-effect companies that will be indirectly impacted. For each company mention if the impact is positive or negative and a one-line reason. Use only real NSE or BSE listed Indian companies.
    
    Event: ${event}

    Respond ONLY with a valid JSON object strictly matching this structure:
    {
      "direct": [
        { "name": "Company Name", "ticker": "TICKER", "impact": "positive" | "negative", "reason": "one-line reason" }
      ],
      "indirect": [
        { "name": "Company Name", "ticker": "TICKER", "impact": "positive" | "negative", "reason": "one-line reason" }
      ]
    }`;

    const completion = await getOpenAI().chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const jsonText = completion.choices[0].message.content.trim().replace(/^```json/, '').replace(/```$/, '');
    const data = JSON.parse(jsonText);
    
    res.json(data);
  } catch (error) {
    handleApiError(res, error, "Failed to analyze event");
  }
});

// FEATURE 3: Portfolio Impact Alerts
app.post('/api/portfolio-alerts', async (req, res) => {
  try {
    if (!requireEnv(res, ['NEWS_API_KEY', 'ALPHA_VANTAGE_API_KEY', 'OPENAI_API_KEY'])) return;

    const { tickers } = req.body; // Array of { ticker, shares, avgBuyPrice }
    if (!tickers || tickers.length === 0) {
      return res.status(400).json({ error: "Portfolio tickers are required" });
    }

    // Fetch latest news
    const indianSources = 'economictimes.indiatimes.com,moneycontrol.com,business-standard.com,livemint.com';
    const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: "NSE OR BSE OR Nifty OR Sensex OR SEBI OR RBI",
        domains: indianSources,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 5,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    const articles = newsResponse.data.articles || [];
    const tickerSymbols = tickers.map(t => t.ticker).join(', ');

    // Fetch current prices for all tickers from Alpha Vantage
    const priceMap = {};
    for (const item of tickers) {
      try {
        const priceResp = await axios.get('https://www.alphavantage.co/query', {
          params: {
            function: 'GLOBAL_QUOTE',
            symbol: `${item.ticker}.NS`, // NSE suffix
            apikey: process.env.ALPHA_VANTAGE_API_KEY
          }
        });
        const quote = priceResp.data['Global Quote'];
        priceMap[item.ticker] = quote ? parseFloat(quote['05. price']) : null;
      } catch {
        priceMap[item.ticker] = null;
      }
    }

    // Analyze each article for portfolio impact
    const alertsRaw = await Promise.all(articles.map(async (article) => {
      if (!article.title) return null;
      try {
        const prompt = `You are an Indian stock market risk analyst. Given this news article and this list of stock tickers, identify which stocks in the portfolio are affected. Rate the impact as High, Medium, or Low. State if the impact is positive or negative and give a one-line reason in simple English for a retail investor.

News: ${article.title}. ${article.description || ''}

Portfolio Tickers: ${tickerSymbols}

Respond ONLY with a valid JSON array. If no stocks are affected, return an empty array []. Each item must match:
[{ "ticker": "TICKER", "severity": "High" | "Medium" | "Low", "direction": "positive" | "negative", "reason": "one-line reason" }]`;

        const completion = await getOpenAI().chat.completions.create({
          model: "gpt-4",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
        });

        const jsonText = completion.choices[0].message.content.trim().replace(/^```json/, '').replace(/```$/, '');
        const impacts = JSON.parse(jsonText);

        return impacts.map(impact => ({
          ...impact,
          newsTitle: article.title,
          newsUrl: article.url,
          newsSource: article.source.name,
          publishedAt: article.publishedAt,
          currentPrice: priceMap[impact.ticker] || null,
          holdings: tickers.find(t => t.ticker === impact.ticker) || null,
        }));
      } catch {
        return null;
      }
    }));

    // Flatten, filter nulls, sort by severity
    const severityOrder = { High: 0, Medium: 1, Low: 2 };
    const alerts = alertsRaw
      .flat()
      .filter(a => a && a.ticker)
      .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    res.json({ alerts });
  } catch (error) {
    handleApiError(res, error, "Failed to analyze portfolio impact");
  }
});

// FEATURE 4: Pre-Earnings IV Crush Forecaster
app.post('/api/iv-crush', async (req, res) => {
  try {
    if (!requireEnv(res, ['NEWS_API_KEY', 'OPENAI_API_KEY'])) return;

    const { ticker, earningsDate } = req.body;
    if (!ticker || !earningsDate) {
      return res.status(400).json({ error: "Ticker and earnings date are required" });
    }

    // Fetch recent news about this stock
    const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: ticker,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 10,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    const articles = newsResponse.data.articles || [];
    const newsSummary = articles
      .filter(a => a.title)
      .map((a, i) => `${i + 1}. ${a.title}`)
      .join('\n');

    // Sentiment score prompt
    const sentimentPrompt = `Rate the overall news sentiment for ${ticker} stock from these headlines on a scale of -1.0 (very negative) to 1.0 (very positive). Respond with ONLY a number.

Headlines:
${newsSummary}`;

    const sentimentCompletion = await getOpenAI().chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: sentimentPrompt }],
      temperature: 0.3,
    });

    const sentimentScore = parseFloat(sentimentCompletion.choices[0].message.content.trim()) || 0;

    // IV Crush analysis prompt
    const ivPrompt = `You are an Indian F&O options trader with 15 years of experience. Based on the following recent news sentiment about this stock before its earnings announcement, analyze whether the options implied volatility is likely overhyped, fairly priced, or underpriced. Consider that Indian retail traders tend to overbuy options before earnings. Give a verdict of Overhyped, Fair, or Underpriced with a confidence percentage and 3 bullet point reasons.

Stock: ${ticker}
Earnings Date: ${earningsDate}
News Sentiment Score: ${sentimentScore} (range -1 to 1)
Recent Headlines:
${newsSummary}

Respond ONLY with a valid JSON object:
{
  "verdict": "Overhyped" | "Fair" | "Underpriced",
  "confidence": <number between 50 and 99>,
  "reasons": ["reason 1", "reason 2", "reason 3"],
  "stockName": "<Full company name for ${ticker}>"
}`;

    const ivCompletion = await getOpenAI().chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: ivPrompt }],
      temperature: 0.7,
    });

    const jsonText = ivCompletion.choices[0].message.content.trim().replace(/^```json/, '').replace(/```$/, '');
    const result = JSON.parse(jsonText);

    res.json({ ...result, ticker, earningsDate, sentimentScore });
  } catch (error) {
    handleApiError(res, error, "Failed to analyze IV crush");
  }
});

// LIVE INDEX DATA (Nifty & Sensex via Alpha Vantage)
app.get('/api/indices', async (req, res) => {
  try {
    if (!requireEnv(res, ['ALPHA_VANTAGE_API_KEY'])) return;

    const [niftyResp, sensexResp] = await Promise.all([
      axios.get('https://www.alphavantage.co/query', {
        params: { function: 'GLOBAL_QUOTE', symbol: 'NSEI', apikey: process.env.ALPHA_VANTAGE_API_KEY }
      }),
      axios.get('https://www.alphavantage.co/query', {
        params: { function: 'GLOBAL_QUOTE', symbol: 'BSESN', apikey: process.env.ALPHA_VANTAGE_API_KEY }
      })
    ]);

    const niftyQ = niftyResp.data['Global Quote'] || {};
    const sensexQ = sensexResp.data['Global Quote'] || {};

    res.json({
      nifty: {
        price: parseFloat(niftyQ['05. price']) || 0,
        change: parseFloat(niftyQ['09. change']) || 0,
        changePercent: niftyQ['10. change percent']?.replace('%', '') || '0',
      },
      sensex: {
        price: parseFloat(sensexQ['05. price']) || 0,
        change: parseFloat(sensexQ['09. change']) || 0,
        changePercent: sensexQ['10. change percent']?.replace('%', '') || '0',
      }
    });
  } catch (error) {
    handleApiError(res, error, "Failed to fetch index data");
  }
});

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'StockSense India Backend Running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
