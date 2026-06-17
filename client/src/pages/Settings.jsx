import { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Settings as SettingsIcon, Key, Info, ExternalLink } from 'lucide-react';

export function Settings() {
  const [copied, setCopied] = useState(null);

  const envVars = [
    {
      key: 'OPENAI_API_KEY',
      label: 'OpenAI API Key',
      description: 'Required for all AI summaries, radar analysis, portfolio alerts, and IV forecasts.',
      link: 'https://platform.openai.com/api-keys',
      linkLabel: 'Get key at platform.openai.com'
    },
    {
      key: 'NEWS_API_KEY',
      label: 'NewsAPI Key',
      description: 'Fetches latest Indian financial news from Economic Times, Moneycontrol, Business Standard, and LiveMint.',
      link: 'https://newsapi.org/register',
      linkLabel: 'Get key at newsapi.org'
    },
    {
      key: 'ALPHA_VANTAGE_API_KEY',
      label: 'Alpha Vantage API Key',
      description: 'Fetches live NSE/BSE stock prices and Nifty 50 / Sensex index values.',
      link: 'https://www.alphavantage.co/support/#api-key',
      linkLabel: 'Get free key at alphavantage.co'
    },
  ];

  const copySnippet = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
          <SettingsIcon size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Settings</h1>
          <p className="text-surface-muted text-sm md:text-base">Configure your API keys to enable all features</p>
        </div>
      </div>

      {/* How to configure */}
      <Card className="border-brand-blue/30 bg-brand-blue/5">
        <div className="flex gap-3">
          <Info size={20} className="text-brand-blue shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="font-semibold text-brand-white">How to configure API keys</p>
            <p className="text-sm text-brand-white/80 leading-relaxed">
              Create a file named <code className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded text-accent-saffron">.env</code> inside the <code className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded text-accent-saffron">server/</code> folder with the following content:
            </p>
            <div className="bg-surface-elevated rounded-lg p-4 font-mono text-sm text-accent-green leading-relaxed border border-surface-border">
              <p>OPENAI_API_KEY=sk-...</p>
              <p>NEWS_API_KEY=abc123...</p>
              <p>ALPHA_VANTAGE_API_KEY=XYZ...</p>
              <p>PORT=5000</p>
            </div>
            <p className="text-xs text-surface-muted">
              Restart the backend server after saving the <code className="font-mono">.env</code> file.
            </p>
          </div>
        </div>
      </Card>

      {/* API Key Cards */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-brand-white flex items-center gap-2">
          <Key size={18} className="text-accent-saffron" /> Required API Keys
        </h2>
        {envVars.map((env) => (
          <Card key={env.key}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-display font-bold text-base text-brand-white">{env.label}</h3>
                <p className="text-xs font-mono text-accent-saffron mt-0.5">{env.key}</p>
              </div>
              <button
                onClick={() => copySnippet(`${env.key}=`, env.key)}
                className="text-xs font-semibold text-brand-blue border border-brand-blue/40 rounded px-3 py-1.5 hover:bg-brand-blue/10 transition-colors shrink-0"
              >
                {copied === env.key ? '✓ Copied!' : 'Copy key name'}
              </button>
            </div>
            <p className="text-sm text-brand-white/80 leading-relaxed mb-3">{env.description}</p>
            <a
              href={env.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-brand-blue hover:underline"
            >
              <ExternalLink size={12} /> {env.linkLabel}
            </a>
          </Card>
        ))}
      </div>

      {/* About */}
      <Card className="border-accent-saffron/20">
        <h2 className="font-display font-bold text-lg text-brand-white mb-3">About StockSense India</h2>
        <p className="text-sm text-brand-white/80 leading-relaxed mb-4">
          StockSense India is an AI-powered financial intelligence platform built for Indian retail investors. 
          It aggregates news from Economic Times, Moneycontrol, Business Standard and LiveMint, 
          analyses it using OpenAI GPT-4, and delivers actionable insights for NSE and BSE traders.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-surface-border">
          {[
            { label: 'AI Engine', value: 'GPT-4' },
            { label: 'Market', value: 'NSE & BSE' },
            { label: 'News Sources', value: '4 Indian' },
            { label: 'Currency', value: '₹ INR' },
          ].map(item => (
            <div key={item.label} className="text-center">
              <p className="font-display font-bold text-lg text-brand-blue">{item.value}</p>
              <p className="text-xs text-surface-muted mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Disclaimer */}
      <p className="text-xs text-surface-muted leading-relaxed border-t border-surface-border pt-6">
        ⚠️ <strong className="text-brand-white/60">Disclaimer:</strong> StockSense India is for educational and informational purposes only. 
        It does not constitute financial advice. Always consult a SEBI-registered investment advisor before making any trading decisions. 
        Past performance does not guarantee future results. Options trading involves significant risk.
      </p>
    </div>
  );
}
