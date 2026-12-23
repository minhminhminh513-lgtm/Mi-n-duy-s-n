interface BrassCoinProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

export function BrassCoin({ size = 'md', className = '' }: BrassCoinProps) {
  return (
    <span
      className={`brass-coin inline-flex items-center justify-center rounded-full shrink-0 border border-[#755013]/60 ${SIZE_CLASSES[size]} ${className}`}
      title="Ấn Hoa Sen"
      aria-label="Ấn Hoa Sen"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-[68%] h-[68%] text-[#4A2E07]"
        fill="currentColor"
        aria-hidden="true"
      >
        {/* Minimal lotus medallion engraving */}
        <path d="M12 4.5c1.5 2.4 2.2 4.8 2.2 6.8 0 2.1-.9 3.6-2.2 4.2-1.3-.6-2.2-2.1-2.2-4.2 0-2 .7-4.4 2.2-6.8Z" />
        <path d="M6.4 8.2c2.1 1.1 3.7 3 4.3 5 .4 1.3.1 2.4-.5 3.1-1.9-.3-3.6-1.7-4.1-3.9-.3-1.4-.2-2.9.3-4.2Z" />
        <path d="M17.6 8.2c.5 1.3.6 2.8.3 4.2-.5 2.2-2.2 3.6-4.1 3.9-.6-.7-.9-1.8-.5-3.1.6-2 2.2-3.9 4.3-5Z" />
        <path d="M5 17.5c2.1-.8 4.4-1.2 7-1.2s4.9.4 7 1.2c-1.8 1.2-4.3 1.9-7 1.9s-5.2-.7-7-1.9Z" />
      </svg>
    </span>
  );
}
