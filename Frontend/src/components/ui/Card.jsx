const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  as = 'div',
  variant = 'default',
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...props
}) {
  const surfaceClass = variant === 'sober' ? 'retro-card-sober' : 'retro-card';
  const baseClass = `${surfaceClass} rounded-[2px] ${
    interactive ? 'retro-card-interactive' : ''
  } ${PADDING[padding] ?? PADDING.md} ${className}`.trim();

  const Tag = as;
  return (
    <Tag className={baseClass} {...props}>
      {children}
    </Tag>
  );
}
