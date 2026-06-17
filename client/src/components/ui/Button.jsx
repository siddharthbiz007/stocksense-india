export function Button({ variant = 'primary', className = '', children, ...props }) {
  const baseStyle = "font-sans rounded-[8px] text-[14px] px-[24px] py-[12px] font-semibold transition-all duration-200 ease-in-out hover:scale-98 active:scale-95 min-h-[40px] flex items-center justify-center";
  
  const variants = {
    primary: "bg-brand-blue text-brand-white hover:brightness-90",
    secondary: "bg-transparent border border-brand-blue text-brand-blue hover:brightness-90",
    danger: "bg-accent-red text-brand-white hover:brightness-90"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
