'use client';

import { useState } from 'react';

export function CustomizeButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="cursor-pointer"
      style={{
        width: '200px',
        background: active
          ? hovered
            ? '#2a2a2a'
            : '#111111'
          : hovered
            ? '#f0f0f0'
            : '#fafafa',
        border: active
          ? '1px solid #111111'
          : hovered
            ? '1px solid #b8b8b8'
            : '1px solid #d4d4d4',
        borderRadius: '9999px',
        padding: '14px 48px',
        fontSize: '1.375rem',
        fontWeight: 400,
        color: active ? '#ffffff' : '#2d3748',
        letterSpacing: '-0.01em',
        boxShadow:
          '0 6px 20px rgba(0,0,0,0.07), 0 2px 6px rgba(0,0,0,0.05)',
        transition: 'background 0.2s ease, border-color 0.2s ease',
      }}
    >
      {active ? 'Done' : 'Customize'}
    </button>
  );
}
