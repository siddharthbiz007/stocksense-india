I want to build a complete, fully functional Indian stock market financial intelligence web application. This app targets Indian retail investors and traders who trade on NSE and BSE. The app has 4 core features. I will explain each feature, the tech stack, UI requirements, and folder structure in detail. Build the entire app from scratch with zero placeholder data and zero mock responses — everything must be real and functional.

APP NAME: StockSense India

TECH STACK
Frontend: React.js with Tailwind CSS for styling. Use Recharts for all data visualizations. Use Axios for all API calls. Use React Router for navigation between pages.
Backend: Node.js with Express.js. All API keys must be stored in a .env file and never exposed to the frontend directly. The backend acts as a middleware between the frontend and external APIs.
AI Engine: OpenAI GPT-4 API for all AI-powered summarization, analysis, and forecasting features.
News Data: NewsAPI.org configured to fetch only from Indian financial news sources — Economic Times, Moneycontrol, Business Standard, and LiveMint.
Market Data: Use Yahoo Finance unofficial API or Alpha Vantage free tier for fetching NSE and BSE stock prices and index data.
Hosting Ready: The app must be ready to deploy on Vercel for frontend and Render for backend. Include a .env.example file with all required environment variable names.
Version Control: Initialize a clean GitHub repository with a proper README.md explaining setup steps, environment variables needed, and how to run locally.

FEATURE 1 — AI NEWS SUMMARIZER
Build a news feed page that fetches the latest financial news from Indian sources only using NewsAPI. The backend must call NewsAPI with keywords like "NSE", "BSE", "Nifty", "Sensex", "Indian stocks", "SEBI", "RBI" to filter only relevant Indian market news.
For each news article fetched, send the full article title and description to OpenAI GPT-4 with this exact instruction: "You are an Indian stock market analyst. Summarize this news into exactly 3 actionable bullet points for a retail investor. Each bullet point must be one sentence. Focus on what action a trader should consider."
Display each article as a card containing the original headline, the news source name and logo, the published time in IST timezone, the NSE or BSE ticker symbol if mentioned, and the 3 AI-generated bullet points below the headline.
Add sector filter buttons at the top so users can filter news by these Indian sectors: Banking and NBFC, Information Technology, Pharma, Automobile, FMCG, Metals and Mining, Energy and Oil, Real Estate and Infrastructure.

FEATURE 2 — SECOND-ORDER EFFECT RADAR
Build a page where the user types any Indian macroeconomic or market event into a text input box. Examples of events: "RBI increases repo rate by 25 basis points", "Crude oil price drops by 5 dollars", "Rupee falls to 85 against dollar", "Government increases import duty on electronics".
After the user submits the event, send it to OpenAI GPT-4 with this exact instruction: "You are a senior Indian equity analyst. For this market event, list 3 directly impacted NSE or BSE listed companies with reason, then list 5 second-order or ripple-effect companies that will be indirectly impacted. For each company mention if the impact is positive or negative and a one-line reason. Use only real NSE or BSE listed Indian companies."
Display the result as a visual three-column chain: the event in the center, direct impact companies on the left with red or green tags, and second-order impact companies on the right with red or green tags. Use Recharts or SVG to draw connecting lines between the event and the companies. Green color means beneficiary, red color means loser.

FEATURE 3 — PORTFOLIO IMPACT ALERTS
Build a portfolio page where the user can manually add their stock holdings. Each entry requires the NSE ticker symbol, the number of shares held, and the average buy price in INR.
Every time the user opens this page or clicks refresh, the app fetches the latest Indian financial news from the backend and sends each news article along with the user's portfolio tickers to OpenAI GPT-4 with this instruction: "You are an Indian stock market risk analyst. Given this news article and this list of stock tickers, identify which stocks in the portfolio are affected. Rate the impact as High, Medium, or Low. State if the impact is positive or negative and give a one-line reason in simple English for a retail investor."
Display alerts as cards sorted by severity — High alerts at the top in red, Medium in orange, Low in yellow. Each alert card must show the affected stock name and ticker, current price fetched live, the user's holdings value in INR with rupee symbol, the severity badge, and the one-line AI reason.
If none of the user's stocks are affected by any current news, show a green banner saying "Your portfolio is safe — no major news impact detected right now."

FEATURE 4 — PRE-EARNINGS IV CRUSH FORECASTER
Build a page where the user enters an NSE stock ticker symbol and selects an upcoming earnings date from a date picker. This feature is only relevant for Nifty 50 and Nifty F&O eligible stocks.
After submission, the backend fetches the last 10 news articles about that stock from NewsAPI, calculates a sentiment score using OpenAI, and then sends this prompt to GPT-4: "You are an Indian F&O options trader with 15 years of experience. Based on the following recent news sentiment about this stock before its earnings announcement, analyze whether the options implied volatility is likely overhyped, fairly priced, or underpriced. Consider that Indian retail traders tend to overbuy options before earnings. Give a verdict of Overhyped, Fair, or Underpriced with a confidence percentage and 3 bullet point reasons."
Display the result as a verdict card showing the stock name and ticker, earnings date, the AI verdict in large bold text with color coding — red for Overhyped, blue for Fair, green for Underpriced — the confidence score as a circular progress chart using Recharts, and the 3 bullet point reasons below.

UI AND DESIGN REQUIREMENTS
Use a dark theme throughout with a deep navy blue background and white text. The top navigation bar must show the app name StockSense India on the left, and live Nifty 50 and Sensex index values with color-coded change percentage on the right — green if up, red if down. Show the current IST time and a label saying "Market Open" between 9:15 AM and 3:30 PM IST on weekdays, otherwise show "Market Closed" in gray.
The sidebar must have icons and labels for all 4 features. The app must be fully mobile responsive since most Indian retail users access from smartphones. Use loading skeleton animations while any data is being fetched. All currency values must display in INR with the ₹ symbol. Use Indian number formatting — lakhs and crores — not millions and billions.

FOLDER STRUCTURE
Create a monorepo with two folders — client for the React frontend and server for the Node.js backend. Include .env.example, README.md with full setup instructions, and a .gitignore file. The README must list all required API keys: OPENAI_API_KEY, NEWS_API_KEY, and ALPHA_VANTAGE_API_KEY.

Build this complete application now with all features fully functional and ready to push to GitHub.