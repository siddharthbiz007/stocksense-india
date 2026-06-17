import { useState, useEffect } from 'react';
import { Activity, Moon } from 'lucide-react';
import { api } from '../../lib/api';

export function Topbar() {
  const [timeStr, setTimeStr] = useState('');
  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [indices, setIndices] = useState({ nifty: null, sensex: null });

  // Format Indian numbers
  const formatPrice = (num) => {
    if (!num) return '—';
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  useEffect(() => {
    const updateMarketStatus = () => {
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000;
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      const istTime = new Date(utc + istOffset);

      const hours = istTime.getHours();
      const minutes = istTime.getMinutes();
      const day = istTime.getDay();

      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hours12 = hours % 12 || 12;
      const minsStr = minutes.toString().padStart(2, '0');
      setTimeStr(`${hours12}:${minsStr} ${ampm} IST`);

      const isWeekday = day >= 1 && day <= 5;
      const timeInMinutes = hours * 60 + minutes;
      const isOpen = isWeekday && timeInMinutes >= (9 * 60 + 15) && timeInMinutes <= (15 * 60 + 30);
      setIsMarketOpen(isOpen);
    };

    updateMarketStatus();
    const interval = setInterval(updateMarketStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch live index data
  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const response = await api.get('/api/indices');
        setIndices(response.data);
      } catch (err) {
        console.warn('Could not fetch live index data:', err.message);
      }
    };
    fetchIndices();
    const interval = setInterval(fetchIndices, 5 * 60 * 1000); // Refresh every 5 min
    return () => clearInterval(interval);
  }, []);

  const IndexDisplay = ({ label, data }) => {
    if (!data?.price) return (
      <div className="flex flex-col items-end">
        <span className="text-[10px] text-surface-muted uppercase font-semibold tracking-wider">{label}</span>
        <span className="font-mono text-surface-muted text-sm">—</span>
      </div>
    );

    const isPositive = parseFloat(data.changePercent) >= 0;
    return (
      <div className="flex flex-col items-end">
        <span className="text-[10px] text-surface-muted uppercase font-semibold tracking-wider">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-sm md:text-base font-bold">{formatPrice(data.price)}</span>
          <span className={`font-mono text-xs font-semibold ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
            {isPositive ? '+' : ''}{parseFloat(data.changePercent || 0).toFixed(2)}%
          </span>
        </div>
      </div>
    );
  };

  return (
    <header className="bg-surface-elevated border-b border-surface-border h-16 px-4 md:px-6 flex items-center justify-between sticky top-0 z-40">
      {/* App name on mobile (sidebar hidden) */}
      <div className="flex md:hidden items-center gap-2">
        <div className="w-6 h-6 rounded bg-brand-navy border border-accent-saffron flex items-center justify-center">
          <div className="w-0.5 h-3 bg-accent-green"></div>
        </div>
        <span className="font-display font-bold text-base tracking-tight">
          StockSense <span className="text-accent-saffron">India</span>
        </span>
      </div>

      {/* Desktop spacer */}
      <div className="hidden md:flex"></div>

      <div className="flex items-center gap-3 md:gap-5">
        {/* Market Status */}
        <div className="flex items-center gap-1.5">
          {isMarketOpen ? (
            <Activity size={16} className="text-accent-green" />
          ) : (
            <Moon size={16} className="text-surface-muted" />
          )}
          <div className="flex flex-col leading-none">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isMarketOpen ? 'text-accent-green' : 'text-surface-muted'}`}>
              {isMarketOpen ? 'Market Open' : 'Market Closed'}
            </span>
            <span className="text-[10px] text-surface-muted">{timeStr}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-surface-border"></div>

        {/* NIFTY 50 — always shown */}
        <IndexDisplay label="NIFTY 50" data={indices.nifty} />

        {/* SENSEX — hidden on mobile */}
        <div className="hidden md:block">
          <IndexDisplay label="SENSEX" data={indices.sensex} />
        </div>
      </div>
    </header>
  );
}
