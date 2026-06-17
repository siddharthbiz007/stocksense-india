import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { BellRing, Plus, Trash2, RefreshCw, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';

// Indian number format: lakhs & crores
function formatINR(num) {
  if (!num) return '—';
  const n = parseFloat(num);
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(2)} L`;
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const SEVERITY_BADGE = { High: 'high', Medium: 'medium', Low: 'low' };

const EMPTY_HOLDING = { ticker: '', shares: '', avgBuyPrice: '' };

export function Portfolio() {
  const [holdings, setHoldings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ss_holdings') || '[]'); } catch { return []; }
  });
  const [newHolding, setNewHolding] = useState(EMPTY_HOLDING);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analyzed, setAnalyzed] = useState(false);

  useEffect(() => {
    localStorage.setItem('ss_holdings', JSON.stringify(holdings));
  }, [holdings]);

  const addHolding = () => {
    if (!newHolding.ticker.trim() || !newHolding.shares || !newHolding.avgBuyPrice) return;
    setHoldings(prev => [...prev, {
      ticker: newHolding.ticker.trim().toUpperCase(),
      shares: parseFloat(newHolding.shares),
      avgBuyPrice: parseFloat(newHolding.avgBuyPrice)
    }]);
    setNewHolding(EMPTY_HOLDING);
  };

  const removeHolding = (index) => {
    setHoldings(prev => prev.filter((_, i) => i !== index));
  };

  const analyzePortfolio = async () => {
    if (holdings.length === 0) return;
    setLoading(true);
    setError(null);
    setAlerts([]);
    try {
      const response = await api.post('/api/portfolio-alerts', { tickers: holdings });
      setAlerts(response.data.alerts || []);
      setAnalyzed(true);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze your portfolio. Please check your API keys and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
          <BellRing size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Portfolio Impact Alerts</h1>
          <p className="text-surface-muted text-sm md:text-base">AI-powered news impact analysis for your holdings</p>
        </div>
      </div>

      {/* Add Holding Form */}
      <Card>
        <h2 className="font-display font-bold text-lg mb-5 text-brand-white">Add Stock Holding</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs text-surface-muted uppercase font-semibold tracking-wider mb-2">NSE Ticker</label>
            <input
              type="text"
              value={newHolding.ticker}
              onChange={e => setNewHolding(p => ({ ...p, ticker: e.target.value }))}
              placeholder="e.g. RELIANCE"
              className="w-full bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-2.5 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors font-mono text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs text-surface-muted uppercase font-semibold tracking-wider mb-2">No. of Shares</label>
            <input
              type="number"
              value={newHolding.shares}
              onChange={e => setNewHolding(p => ({ ...p, shares: e.target.value }))}
              placeholder="e.g. 100"
              className="w-full bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-2.5 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-surface-muted uppercase font-semibold tracking-wider mb-2">Avg Buy Price (₹)</label>
            <input
              type="number"
              value={newHolding.avgBuyPrice}
              onChange={e => setNewHolding(p => ({ ...p, avgBuyPrice: e.target.value }))}
              placeholder="e.g. 2450.00"
              className="w-full bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-2.5 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors"
            />
          </div>
        </div>
        <Button onClick={addHolding} variant="primary" className="w-full sm:w-auto">
          <Plus size={16} className="mr-2" /> Add to Portfolio
        </Button>
      </Card>

      {/* Holdings List */}
      {holdings.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-brand-white">My Holdings ({holdings.length} stocks)</h2>
            <Button onClick={analyzePortfolio} variant="primary" disabled={loading} className="!py-2 !px-4 !min-h-[36px] !text-sm">
              {loading ? (
                <><RefreshCw size={14} className="mr-2 animate-spin" /> Analyzing...</>
              ) : (
                <><RefreshCw size={14} className="mr-2" /> Analyze News Impact</>
              )}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-surface-border">
                  <th className="pb-3 text-surface-muted font-semibold uppercase text-xs tracking-wider">Ticker</th>
                  <th className="pb-3 text-surface-muted font-semibold uppercase text-xs tracking-wider">Shares</th>
                  <th className="pb-3 text-surface-muted font-semibold uppercase text-xs tracking-wider">Avg Buy</th>
                  <th className="pb-3 text-surface-muted font-semibold uppercase text-xs tracking-wider">Total Cost</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border/50">
                {holdings.map((h, i) => (
                  <tr key={i} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="py-3 font-mono font-bold text-brand-blue">{h.ticker}</td>
                    <td className="py-3 font-mono">{h.shares.toLocaleString('en-IN')}</td>
                    <td className="py-3 font-mono">₹{parseFloat(h.avgBuyPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="py-3 font-mono">{formatINR(h.shares * h.avgBuyPrice)}</td>
                    <td className="py-3 text-right">
                      <button onClick={() => removeHolding(i)} className="text-surface-muted hover:text-accent-red transition-colors p-1">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card className="border-accent-red/50 bg-accent-red/10">
          <p className="text-accent-red font-medium">{error}</p>
        </Card>
      )}

      {/* Skeleton loaders */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      )}

      {/* All Clear Banner */}
      {analyzed && !loading && !error && alerts.length === 0 && (
        <div className="flex items-center gap-4 p-6 rounded-2xl bg-accent-green/10 border border-accent-green/40">
          <CheckCircle size={28} className="text-accent-green shrink-0" />
          <div>
            <p className="font-display font-bold text-accent-green text-lg">Your portfolio is safe</p>
            <p className="text-brand-white/80 text-sm mt-1">No major news impact detected right now.</p>
          </div>
        </div>
      )}

      {/* Alert Cards */}
      {!loading && alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-brand-white">News Impact Alerts</h2>
          {alerts.map((alert, i) => {
            const holdingData = holdings.find(h => h.ticker === alert.ticker);
            const currentPrice = alert.currentPrice;
            const totalCurrent = currentPrice && holdingData ? currentPrice * holdingData.shares : null;
            const totalCost = holdingData ? holdingData.avgBuyPrice * holdingData.shares : null;
            const pnl = totalCurrent && totalCost ? totalCurrent - totalCost : null;

            return (
              <Card key={i} className={`border-l-4 space-y-3
                ${alert.severity === 'High' ? 'border-l-accent-red bg-accent-red/5' :
                  alert.severity === 'Medium' ? 'border-l-accent-orange bg-accent-orange/5' :
                  'border-l-accent-saffron bg-accent-saffron/5'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-bold text-xl text-brand-white">{alert.ticker}</span>
                    <Badge variant={SEVERITY_BADGE[alert.severity]}>{alert.severity} Impact</Badge>
                    <Badge variant={alert.direction === 'positive' ? 'positive' : 'negative'}>
                      {alert.direction === 'positive' ? '▲ Positive' : '▼ Negative'}
                    </Badge>
                  </div>
                  {currentPrice && (
                    <div className="font-mono text-right">
                      <p className="text-xs text-surface-muted">Current Price</p>
                      <p className="text-lg font-bold text-brand-white">₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                    </div>
                  )}
                </div>

                <p className="text-brand-white/90 text-sm leading-relaxed">{alert.reason}</p>

                <div className="flex flex-wrap gap-6 pt-1 border-t border-surface-border/50">
                  {holdingData && (
                    <div>
                      <p className="text-xs text-surface-muted">Holdings Value</p>
                      <p className="font-mono font-bold text-sm">{formatINR(totalCurrent || holdingData.avgBuyPrice * holdingData.shares)}</p>
                    </div>
                  )}
                  {pnl !== null && (
                    <div>
                      <p className="text-xs text-surface-muted">Unrealised P&L</p>
                      <p className={`font-mono font-bold text-sm ${pnl >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                        {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
                      </p>
                    </div>
                  )}
                  <div className="flex-1 min-w-[160px]">
                    <p className="text-xs text-surface-muted">From news</p>
                    <a href={alert.newsUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-brand-blue hover:underline truncate block max-w-xs">
                      {alert.newsTitle}
                    </a>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty portfolio prompt */}
      {holdings.length === 0 && (
        <Card className="text-center py-16">
          <BellRing size={40} className="text-surface-muted mx-auto mb-4" />
          <p className="font-display font-bold text-xl text-brand-white mb-2">No Holdings Added</p>
          <p className="text-surface-muted text-sm">Add your NSE stocks above to get AI-powered news impact alerts.</p>
        </Card>
      )}
    </div>
  );
}
