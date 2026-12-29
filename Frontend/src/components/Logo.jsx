import { useId } from 'react';

export const SHIELD_PATH =
  'M22 14 H98 V46 C98 74 84 93 60 108 C36 93 22 74 22 46 Z';

export const SERPENT_PATH =
  'M62 36.2 L68.5 28.8 C72.2 27.2 75.8 27 78.5 27 C84.8 27 87.8 33.4 87.8 41.5 C87.8 49.5 81.5 53.5 62.2 63.3 C50.5 69.2 46.2 72.5 46.2 76 C46.2 82.5 50 88.5 55.5 93.5 C47.2 90 39.5 83.2 39.5 76 C39.5 67.8 46.5 62.2 57.8 56.7 C75.5 48.2 80 45.2 80 41.5 C80 37.2 78.8 34.8 75.8 34.8 C73.6 34.8 72.2 36.2 71.2 39.5 L67.2 41.2 Z';

function TwinSerpents({ maskId, showShield = true }) {
  return (
    <>
      {showShield && (
        <path
          d={SHIELD_PATH}
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinejoin="miter"
        />
      )}
      <g mask={`url(#${maskId})`}>
        <path
          transform="translate(120 0) scale(-1 1)"
          fill="currentColor"
          d={SERPENT_PATH}
        />
      </g>
      <path fill="var(--accent, #1D5C46)" d={SERPENT_PATH} />
    </>
  );
}

/**
 * Emblema geométrico DSS: escudo sobrio con dos serpientes entrelazadas en S.
 * Hereda el color principal vía `currentColor` y el acento vía `--accent`.
 */
export function Logo({
  variant = 'mark',
  size = 32,
  className = '',
  title = 'DSS — Dering Salazar',
}) {
  const uid = useId();
  const maskId = `dss-gap-${uid.replace(/:/g, '')}`;
  const isDecorative = !title;

  const accessibilityProps = isDecorative
    ? { 'aria-hidden': 'true' }
    : { role: 'img', 'aria-label': title };

  const maskDef = (
    <defs>
      <mask id={maskId}>
        <rect x="0" y="0" width="120" height="120" fill="white" />
        <path
          d={SERPENT_PATH}
          fill="black"
          stroke="black"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </mask>
    </defs>
  );

  if (variant === 'wordmark') {
    const width = Math.round(size * 2.9);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 232 80"
        width={width}
        height={size}
        fill="none"
        className={`shrink-0 select-none ${className}`.trim()}
        {...accessibilityProps}
      >
        {!isDecorative && <title>{title}</title>}
        {maskDef}
        <g transform="translate(4 4) scale(0.6)">
          <TwinSerpents maskId={maskId} showShield />
        </g>
        <g
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        >
          <path d="M98.5 26.5 H108 C117.5 26.5 121.5 31.5 121.5 40 C121.5 48.5 117.5 53.5 108 53.5 H98.5 Z" />
          <path d="M158.5 31 C158.5 25.5 135.5 25.5 135.5 32.5 C135.5 39.5 158.5 40.5 158.5 47.5 C158.5 54.5 135.5 54.5 135.5 49" />
          <path d="M194.5 31 C194.5 25.5 171.5 25.5 171.5 32.5 C171.5 39.5 194.5 40.5 194.5 47.5 C194.5 54.5 171.5 54.5 171.5 49" />
        </g>
        <rect
          x="206"
          y="51.5"
          width="18"
          height="4.5"
          fill="var(--accent, #1D5C46)"
        />
      </svg>
    );
  }

  if (variant === 'letters') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="22 22 76 76"
        width={size}
        height={size}
        fill="none"
        className={`shrink-0 select-none ${className}`.trim()}
        {...accessibilityProps}
      >
        {!isDecorative && <title>{title}</title>}
        {maskDef}
        <TwinSerpents maskId={maskId} showShield={false} />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      className={`shrink-0 select-none ${className}`.trim()}
      {...accessibilityProps}
    >
      {!isDecorative && <title>{title}</title>}
      {maskDef}
      <TwinSerpents maskId={maskId} showShield />
    </svg>
  );
}

export default Logo;
