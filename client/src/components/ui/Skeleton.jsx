export function Skeleton({ className = '', rounded = 'rounded-[12px]', ...props }) {
  return (
    <div 
      className={`bg-surface-elevated animate-pulse ${rounded} ${className}`}
      style={{
        backgroundImage: 'linear-gradient(90deg, #1F2937 0px, #374151 40px, #1F2937 80px)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite linear'
      }}
      {...props}
    />
  );
}
