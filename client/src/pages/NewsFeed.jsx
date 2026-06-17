import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { Newspaper } from 'lucide-react';
import { api } from '../lib/api';

const SECTORS = [
  "All",
  "Banking and NBFC",
  "Information Technology",
  "Pharma",
  "Automobile",
  "FMCG",
  "Metals and Mining",
  "Energy and Oil",
  "Real Estate and Infrastructure"
];

export function NewsFeed() {
  const [activeSector, setActiveSector] = useState("All");
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = activeSector !== "All" ? { category: activeSector } : {};
        const response = await api.get('/api/news', { params });
        setNews(response.data.articles || []);
      } catch (err) {
        console.error("Failed to fetch news", err);
        setError("Unable to load latest market news. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [activeSector]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
          <Newspaper size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">AI News Summarizer</h1>
          <p className="text-surface-muted text-sm md:text-base">Actionable intelligence from Indian financial sources</p>
        </div>
      </div>

      {/* Sector Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {SECTORS.map(sector => (
          <Button 
            key={sector}
            variant={activeSector === sector ? 'primary' : 'secondary'}
            onClick={() => setActiveSector(sector)}
            className="whitespace-nowrap !py-2 !px-4 !min-h-[36px]"
          >
            {sector}
          </Button>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <Card className="border-accent-red/50 bg-accent-red/10">
          <p className="text-accent-red font-medium">{error}</p>
        </Card>
      )}

      {/* Loading Skeletons */}
      {loading && !error && (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="space-y-4">
              <div className="flex gap-4 items-center">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* News Feed */}
      {!loading && !error && news.length === 0 && (
        <Card className="text-center py-12">
          <p className="text-surface-muted">No news found for this sector at the moment.</p>
        </Card>
      )}

      {!loading && !error && news.length > 0 && (
        <div className="space-y-4">
          {news.map((article, index) => (
            <Card key={index} isNews={true} newsType="neutral" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-display text-lg font-bold text-brand-white leading-snug">
                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-blue transition-colors">
                      {article.title}
                    </a>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-3 text-xs text-surface-muted">
                    <span className="font-semibold text-brand-white bg-surface-elevated px-2 py-1 rounded">{article.sourceName}</span>
                    <span>•</span>
                    <span>{new Date(article.publishedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} IST</span>
                    {article.ticker && (
                      <>
                        <span>•</span>
                        <Badge variant="neutral" className="font-mono">{article.ticker}</Badge>
                      </>
                    )}
                  </div>
                </div>
                {article.urlToImage && (
                  <img src={article.urlToImage} alt={article.sourceName} className="w-full sm:w-28 sm:h-20 object-cover rounded-lg border border-surface-border" />
                )}
              </div>
              
              <div className="bg-surface-elevated rounded-lg p-4 space-y-3 mt-2 border border-surface-border/50">
                <div className="text-[11px] font-semibold uppercase text-brand-blue tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-pulse"></span>
                  AI Analysis
                </div>
                <ul className="space-y-2">
                  {article.summaryBullets?.map((bullet, i) => (
                    <li key={i} className="text-sm text-brand-white/90 flex gap-2 items-start">
                      <span className="text-brand-blue mt-0.5">•</span>
                      <span className="leading-relaxed">{bullet.replace(/^[-•]\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
