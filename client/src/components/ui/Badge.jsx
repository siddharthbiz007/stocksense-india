export function Badge({ variant = 'neutral', className = '', children, ...props }) {
  const baseStyle = "rounded-full text-[11px] font-semibold uppercase tracking-[0.05em] px-2 py-0.5 inline-flex items-center justify-center";
  
  const variants = {
    high: "bg-accent-red text-brand-white",
    medium: "bg-accent-orange text-brand-white",
    low: "bg-accent-saffron text-brand-navy",
    positive: "bg-accent-green text-brand-white",
    negative: "bg-accent-red text-brand-white",
    neutral: "bg-surface-elevated text-surface-muted border border-surface-border",
  };

  return (
    <span className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
}
