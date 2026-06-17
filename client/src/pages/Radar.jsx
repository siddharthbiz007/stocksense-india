import { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { GitBranch, ArrowRight, Activity } from 'lucide-react';
import { api } from '../lib/api';

export function Radar() {
  const [eventQuery, setEventQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [radarData, setRadarData] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!eventQuery.trim()) return;

    setLoading(true);
    setError(null);
    setRadarData(null);

    try {
      const response = await api.post('/api/radar', { event: eventQuery });
      setRadarData(response.data);
    } catch (err) {
      console.error("Radar error:", err);
      setError("Analysis failed. Please try again or rephrase the event.");
    } finally {
      setLoading(false);
    }
  };

  const CompanyCard = ({ company }) => (
    <div className={`p-4 rounded-xl border relative bg-surface-elevated z-10 transition-colors
      ${company.impact === 'positive' ? 'border-accent-green/40 hover:border-accent-green' : 'border-accent-red/40 hover:border-accent-red'}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-display font-bold text-sm md:text-base leading-tight pr-2">{company.name}</h4>
        <Badge variant={company.impact === 'positive' ? 'positive' : 'negative'} className="shrink-0">
          {company.ticker}
        </Badge>
      </div>
      <p className="text-xs text-brand-white/80 leading-relaxed">{company.reason}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
          <GitBranch size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Second-Order Effect Radar</h1>
          <p className="text-surface-muted text-sm md:text-base">Discover hidden market impacts of macroeconomic events</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleAnalyze} className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={eventQuery}
            onChange={(e) => setEventQuery(e.target.value)}
            placeholder='e.g. "RBI increases repo rate by 25 basis points"'
            className="flex-1 bg-surface-elevated border border-surface-border rounded-[8px] px-4 py-3 min-h-[44px] focus:outline-none focus:border-brand-blue text-brand-white placeholder:text-surface-muted transition-colors"
          />
          <Button type="submit" variant="primary" disabled={loading} className="md:w-auto w-full group">
            {loading ? (
              <span className="flex items-center gap-2">
                <Activity className="animate-spin" size={18} /> Analyzing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Analyze Impact <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </span>
            )}
          </Button>
        </form>
      </Card>

      {error && (
        <Card className="border-accent-red/50 bg-accent-red/10">
          <p className="text-accent-red font-medium">{error}</p>
        </Card>
      )}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative mt-12">
           <div className="space-y-4">
              <Skeleton className="h-[100px] w-full" />
           </div>
           <div className="space-y-4">
             {[1,2,3].map(i => <Skeleton key={i} className="h-[120px] w-full" />)}
           </div>
           <div className="space-y-4">
             {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-[120px] w-full" />)}
           </div>
        </div>
      )}

      {radarData && (
        <div className="overflow-x-auto pb-8">
          <div className="min-w-[800px] grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-16 relative mt-8">
            
            {/* SVG Connecting Lines (Absolute behind everything) */}
            <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none hidden md:block" style={{ top: '50px' }}>
              <path d="M 16.66% 50 L 50% 20" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" />
              <path d="M 16.66% 50 L 50% 50" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" />
              <path d="M 16.66% 50 L 50% 80" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" />
              
              <path d="M 50% 20 L 83.33% 10" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" strokeDasharray="4 4" />
              <path d="M 50% 20 L 83.33% 30" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" strokeDasharray="4 4" />
              <path d="M 50% 50 L 83.33% 50" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" strokeDasharray="4 4" />
              <path d="M 50% 80 L 83.33% 70" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" strokeDasharray="4 4" />
              <path d="M 50% 80 L 83.33% 90" stroke="#374151" strokeWidth="2" fill="none" opacity="0.5" strokeDasharray="4 4" />
            </svg>

            {/* Column 1: The Event */}
            <div className="flex flex-col justify-center">
              <h3 className="text-surface-muted text-sm uppercase font-bold tracking-wider mb-4 text-center md:text-left">Trigger Event</h3>
              <div className="p-6 rounded-2xl bg-brand-blue/10 border-2 border-brand-blue z-10 shadow-[0_0_30px_rgba(37,99,235,0.2)]">
                <p className="font-display font-bold text-lg md:text-xl text-center md:text-left leading-tight text-brand-white">
                  "{eventQuery}"
                </p>
              </div>
            </div>

            {/* Column 2: Direct Impacts */}
            <div className="flex flex-col justify-center space-y-6 relative">
              <h3 className="text-surface-muted text-sm uppercase font-bold tracking-wider mb-2 text-center md:text-left">Direct Impact (Tier 1)</h3>
              {radarData.direct?.map((company, i) => (
                <CompanyCard key={`dir-${i}`} company={company} />
              ))}
            </div>

            {/* Column 3: Indirect / Second Order */}
            <div className="flex flex-col justify-center space-y-4 relative">
              <h3 className="text-surface-muted text-sm uppercase font-bold tracking-wider mb-2 text-center md:text-left">Ripple Effect (Tier 2)</h3>
              {radarData.indirect?.map((company, i) => (
                <CompanyCard key={`ind-${i}`} company={company} />
              ))}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
