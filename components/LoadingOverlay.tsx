export function LoadingOverlay() {
  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center"
      style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}
    >
      <div className="h-8 w-8 rounded-full border-2 border-zinc-200 border-t-zinc-500 animate-spin" />
    </div>
  );
}
