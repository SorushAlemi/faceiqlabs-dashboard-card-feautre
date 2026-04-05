export function AvatarSelector({
  options,
  selected,
  isOpen,
  onToggle,
  onSelect,
}: {
  options: string[];
  selected: number;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={onToggle}
        className="h-7 w-7 rounded-full overflow-hidden border-2 border-zinc-200 hover:border-zinc-400 transition-colors cursor-pointer flex-shrink-0 flex items-center justify-center"
        style={{ background: options[selected] }}
      >
        {selected === 0 ? (
          <img
            src="/images/hGF2wlpk_400x400.jpg"
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <AvatarPlaceholderIcon />
        )}
      </button>
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={onToggle}
          />
          <div className="absolute top-9 left-0 bg-white rounded-xl shadow-lg border border-zinc-100 p-2 flex gap-2 z-20">
            {options.map((color, i) => (
              <button
                key={i}
                onClick={() => onSelect(i)}
                className="h-7 w-7 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150 overflow-hidden"
                style={{
                  background: color,
                  outline:
                    selected === i
                      ? '2px solid #3f3f46'
                      : '2px solid transparent',
                  outlineOffset: '2px',
                  transform: selected === i ? 'scale(1.15)' : 'scale(1)',
                }}
              >
                {i === 0 ? (
                  <img
                    src="/images/hGF2wlpk_400x400.jpg"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarPlaceholderIcon />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function AvatarPlaceholderIcon() {
  return (
    <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  );
}
