const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  as = 'div',
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...props
}) {
  const baseClass = `card-editorial rounded-[4px] border border-[var(--border)] transition-[transform,border-color,background-color] duration-200 ease-[var(--ease-out)] ${
    interactive ? 'card-interactive-editorial' : ''
  } ${PADDING[padding] ?? PADDING.md} ${className}`;

  const Tag = as;
  return (
    <Tag className={baseClass} {...props}>
      {children}
    </Tag>
  );
}
