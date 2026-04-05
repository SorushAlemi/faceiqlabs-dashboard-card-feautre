export function CarouselArrow({
  direction,
  visible,
  onClick,
}: {
  direction: 'left' | 'right';
  visible: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition:
          'opacity 0.3s ease, background-color 0.2s ease, border-color 0.2s ease',
        position: 'relative',
        zIndex: 10,
      }}
    >
      <svg
        className="h-4 w-4 text-zinc-600"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d={direction === 'left' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
        />
      </svg>
    </button>
  );
}
