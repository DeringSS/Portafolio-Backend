export function Container({ as: Component = 'div', children, className = '' }) {
  return (
    <Component className={`mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10 ${className}`}>
      {children}
    </Component>
  );
}
