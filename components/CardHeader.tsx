import type { ReactNode } from 'react';

export function CardHeader({
  icon,
  title,
  actionLabel,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
            {icon}
          </div>
          <span
            className="text-2xl tracking-tight text-zinc-900"
            style={{ fontWeight: 450 }}
          >
            {title}
          </span>
        </div>
        {actionLabel &&
          (onAction ? (
            <button
              onClick={onAction}
              className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          ) : (
            <span className="text-sm font-medium text-zinc-700">
              {actionLabel}
            </span>
          ))}
      </div>
      <div className="border-t border-zinc-200/50" />
    </>
  );
}
