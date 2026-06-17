export function Card({ className = '', children, isNews = false, newsType = 'neutral', ...props }) {
  const baseStyle = "bg-surface-card border border-surface-border rounded-[12px] p-[16px] sm:p-[20px] transition-all duration-200 hover:border-brand-blue/30 w-full";
  
  let newsBorder = "";
  if (isNews) {
    if (newsType === 'positive') newsBorder = "border-l-4 border-l-accent-green";
    else if (newsType === 'negative') newsBorder = "border-l-4 border-l-accent-red";
    else newsBorder = "border-l-4 border-l-surface-muted";
  }

  return (
    <div className={`${baseStyle} ${newsBorder} ${className}`} {...props}>
      {children}
    </div>
  );
}
