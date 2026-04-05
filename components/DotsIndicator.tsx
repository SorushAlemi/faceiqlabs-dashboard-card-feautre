export function DotsIndicator({
  count,
  activeIndex,
  visible,
}: {
  count: number;
  activeIndex: number;
  visible: boolean;
}) {
  return (
    <div
      className="flex items-center gap-2"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.3s ease' }}
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="h-2 rounded-full bg-zinc-500 transition-all duration-300"
          style={{
            width: activeIndex === i ? '20px' : '8px',
            opacity: activeIndex === i ? 1 : 0.35,
          }}
        />
      ))}
    </div>
  );
}
