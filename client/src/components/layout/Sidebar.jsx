import { NavLink } from 'react-router-dom';
import { Newspaper, GitBranch, BellRing, TrendingUp, Settings } from 'lucide-react';

export function Sidebar() {
  const navItems = [
    { name: 'News Summarizer', path: '/', icon: <Newspaper size={20} /> },
    { name: 'Second-Order Radar', path: '/radar', icon: <GitBranch size={20} /> },
    { name: 'Portfolio Alerts', path: '/portfolio', icon: <BellRing size={20} /> },
    { name: 'IV Crush Forecaster', path: '/forecaster', icon: <TrendingUp size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className="fixed bottom-0 w-full md:w-64 bg-surface-elevated md:h-screen md:sticky md:top-0 border-t md:border-t-0 md:border-r border-surface-border z-50 flex flex-row md:flex-col justify-between md:justify-start">
      <div className="hidden md:flex p-6 items-center gap-3 border-b border-surface-border">
        {/* Mock Logo Icon: Candle + Node */}
        <div className="w-8 h-8 rounded bg-brand-navy border border-accent-saffron flex items-center justify-center relative">
          <div className="w-1.5 h-4 bg-accent-green absolute"></div>
          <div className="w-3 h-2 bg-accent-green absolute"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-accent-saffron absolute -right-1 top-0"></div>
        </div>
        <div className="font-display font-bold text-xl tracking-tight">
          StockSense <span className="text-accent-saffron text-lg">India</span>
        </div>
      </div>
      
      <nav className="flex-1 px-2 py-2 md:py-6 flex md:flex-col justify-around md:justify-start gap-1 w-full overflow-x-auto md:overflow-hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 md:px-4 md:py-3 rounded-[8px] transition-colors whitespace-nowrap min-w-[70px] justify-center md:justify-start ${
                isActive 
                  ? 'bg-brand-blue/10 text-brand-blue font-semibold' 
                  : 'text-surface-muted hover:text-brand-white hover:bg-surface-border/50'
              }`
            }
          >
            {item.icon}
            <span className="text-xs md:text-sm hidden sm:block md:block">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
