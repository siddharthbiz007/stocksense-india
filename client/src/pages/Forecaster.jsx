import { useState } from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { TrendingUp, Activity } from 'lucide-react';
import { api } from '../lib/api';

const VERDICT_CONFIG = {
  Overhyped: {
    color: '#EF4444',
    badgeVariant: 'negative',
    bg: 'bg-accent-red/10',
    border: 'border-accent-red/40',
    description: 'Options are likely priced too high. IV Crush risk is significant after earnings.',
    emoji: '🔴'
  },
  Fair: {
    color: '#2563EB',
    badgeVariant: 'neutral',
    bg: 'bg-brand-blue/10',
    border: 'border-brand-blue/40',
    description: 'Options appear fairly valued relative to expected move.',
    emoji: '🔵'
  },
  Underpriced: {
    color: '#22C55E',
    badgeVariant: 'positive',
    bg: 'bg-accent-green/10',
    border: 'border-accent-green/40',
    description: 'Options may be undervalued. Potential opportunity for long options strategies.',
    emoji: '🟢'
  }
};

const NIFTY50_TICKERS = [
  'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'HINDUNILVR', 'ITC', 'SBIN',
  'BHARTIARTL', 'BAJFINANCE', 'KOTAKBANK', 'LT', 'HCLTECH', 'ASIANPAINT', 'AXISBANK',
  'MARUTI', 'TITAN', 'SUNPHARMA', 'ULTRACEMCO', 'WIPRO', 'NESTLEIND', 'TECHM',
  'POWERGRID', 'NTPC', 'ONGC', 'COALINDIA', 'DIVISLAB', 'DRREDDY', 'CIPLA', 'GRASIM'
];

export function Forecaster() {
  const [ticker, setTicker] = useState('');
  const [earningsDate, setEarningsDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ticker.trim() || !earningsDate) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await api.post('/api/iv-crush', {
        ticker: ticker.trim().toUpperCase(),
        earningsDate
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Ensure the ticker is a valid F&O eligible NSE stock.");
    } finally {
      setLoading(false);
    }
  };

  const verdictConfig = result ? VERDICT_CONFIG[result.verdict] : null;

  // Chart data for RadialBar (confidence)
  const chartData = result && verdictConfig ? [{ value: result.confidence, fill: verdictConfig.color }] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
          <TrendingUp size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Pre-Earnings IV Crush Forecaster</h1>
          <p className="text-surface-muted text-sm md:text-base">Implied Volatility (IV) analysis for F&O eligible Nifty stocks</p>
        </div>
      </div>

      {/* Input Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs text-surface-muted uppercase font-semibold tracking-wider mb-2">
                NSE Ticker (Nifty F&O Stocks)
              </label>
              <input
                type="text"
                value={ticker}
                onChange={e => setTicker(e.target.value)}
                placeholder="e.g. RELIANCE, INFY, TCS"
                list="nifty-tickers"
                className="w-full bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-3 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors font-mono uppercase"
              />
              <datalist id="nifty-tickers">
                {NIFTY50_TICKERS.map(t => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div>
              <label className="block text-xs text-surface-muted uppercase font-semibold tracking-wider mb-2">
                Earnings Date
              </label>
              <input
                type="date"
                value={earningsDate}
                onChange={e => setEarningsDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-3 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={loading || !ticker || !earningsDate} className="w-full md:w-auto group">
            {loading ? (
              <><Activity size={16} className="mr-2 animate-spin" /> Running AI Analysis...</>
            ) : (
              <><TrendingUp size={16} className="mr-2" /> Forecast IV Crush</>
            )}
          </Button>
        </form>

        {/* Ticker Reference */}
        <div className="mt-5 pt-4 border-t border-surface-border">
          <p className="text-xs text-surface-muted mb-3 uppercase font-semibold tracking-wider">Popular F&O Stocks</p>
          <div className="flex flex-wrap gap-2">
            {NIFTY50_TICKERS.slice(0, 12).map(t => (
              <button
                key={t}
                onClick={() => setTicker(t)}
                className={`font-mono text-xs px-2 py-1 rounded border transition-colors
                  ${ticker === t
                    ? 'bg-brand-blue text-white border-brand-blue'
                    : 'bg-surface-elevated text-surface-muted border-surface-border hover:border-brand-blue hover:text-brand-blue'
                  }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <Card className="border-accent-red/50 bg-accent-red/10">
          <p className="text-accent-red font-medium">{error}</p>
        </Card>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-4/5" />
          </div>
        </div>
      )}

      {/* Verdict Card */}
      {result && verdictConfig && (
        <div className={`rounded-2xl border-2 p-6 md:p-8 ${verdictConfig.bg} ${verdictConfig.border} space-y-8`}>
          
          {/* Stock + Verdict Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-surface-muted uppercase tracking-wider mb-1 font-semibold">F&O Analysis</p>
              <h2 className="font-display font-bold text-3xl text-brand-white">
                {result.stockName || ticker}
                <span className="font-mono text-surface-muted text-lg ml-3">{ticker}</span>
              </h2>
              <p className="text-sm text-surface-muted mt-1">
                Earnings Date: <span className="text-brand-white font-semibold">
                  {new Date(result.earningsDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-surface-muted mb-2">Sentiment Score</p>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${((result.sentimentScore + 1) / 2) * 100}%`,
                      backgroundColor: result.sentimentScore >= 0 ? '#22C55E' : '#EF4444'
                    }}
                  />
                </div>
                <span className={`font-mono text-sm font-bold ${result.sentimentScore >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                  {result.sentimentScore >= 0 ? '+' : ''}{result.sentimentScore.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Main Verdict + Confidence Ring */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Confidence Ring */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="75%"
                    outerRadius="100%"
                    startAngle={90}
                    endAngle={-270}
                    data={chartData}
                  >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar
                      background={{ fill: '#1F2937' }}
                      dataKey="value"
                      cornerRadius={10}
                      fill={verdictConfig.color}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono font-bold text-4xl" style={{ color: verdictConfig.color }}>
                    {result.confidence}%
                  </span>
                  <span className="text-xs text-surface-muted mt-1">Confidence</span>
                </div>
              </div>
              <p className="text-sm text-surface-muted text-center max-w-[200px] leading-relaxed">
                {verdictConfig.description}
              </p>
            </div>

            {/* Verdict & Reasons */}
            <div className="space-y-6">
              <div>
                <p className="text-xs text-surface-muted uppercase tracking-wider mb-3 font-semibold">AI Verdict</p>
                <p className="font-display font-bold text-5xl md:text-6xl" style={{ color: verdictConfig.color }}>
                  {verdictConfig.emoji} {result.verdict}
                </p>
              </div>

              <div>
                <p className="text-xs text-surface-muted uppercase tracking-wider mb-3 font-semibold">Key Reasons</p>
                <ul className="space-y-3">
                  {result.reasons?.map((reason, i) => (
                    <li key={i} className="flex gap-3 items-start">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: verdictConfig.color + '22', color: verdictConfig.color }}>
                        {i + 1}
                      </span>
                      <span className="text-sm text-brand-white/90 leading-relaxed">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-surface-border/50">
                <p className="text-xs text-surface-muted">
                  ⚠️ This analysis is for educational purposes only. Options trading involves significant risk. 
                  Always consult a SEBI-registered advisor before trading.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
