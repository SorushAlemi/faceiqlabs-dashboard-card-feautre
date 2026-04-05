import type { CSSProperties, ReactNode } from 'react';

const BASE_STYLE: CSSProperties = {
  background: '#f5f5f5',
  border: '1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
};

export function CardShell({
  children,
  width,
  height,
  maxWidth,
  borderRadius,
  className = '',
  jiggle = false,
  slideClass = '',
  disabled = false,
  style,
}: {
  children: ReactNode;
  width?: string;
  height?: string;
  maxWidth?: string;
  borderRadius?: string;
  className?: string;
  jiggle?: boolean;
  slideClass?: string;
  disabled?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`flex flex-col rounded-[2rem] overflow-hidden ${jiggle ? 'jiggle' : ''} ${slideClass} ${className}`.trim()}
      style={{
        ...BASE_STYLE,
        ...(width ? { width } : {}),
        ...(height ? { height } : {}),
        ...(maxWidth ? { maxWidth } : {}),
        ...(borderRadius ? { borderRadius } : {}),
        ...(disabled
          ? { pointerEvents: 'none' as const, userSelect: 'none' as const }
          : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}
