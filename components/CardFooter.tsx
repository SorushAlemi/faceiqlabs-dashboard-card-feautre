export function CardFooter({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="group border-t border-zinc-200/30 py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer"
    >
      <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
        {label}
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  );
}
