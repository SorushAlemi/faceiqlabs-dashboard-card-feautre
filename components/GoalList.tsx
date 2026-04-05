type GoalItem = {
  id: number;
  label: string;
  checked: boolean;
};

export function GoalList({
  goals,
  onToggle,
  onDelete,
  draft,
  onDraftChange,
  onAdd,
  placeholder,
  maxGoals,
}: {
  goals: GoalItem[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  draft: string;
  onDraftChange: (val: string) => void;
  onAdd: () => void;
  placeholder: string;
  maxGoals: number;
}) {
  const checked = goals.filter((i) => i.checked).length;

  return (
    <div className="w-full md:w-96 px-8 pt-4 pb-3 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-medium text-zinc-900">Action Plan</h2>
        <div className="flex-1 h-1 rounded-full bg-zinc-200/70 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: goals.length
                ? `${(checked / goals.length) * 100}%`
                : '0%',
              background: checked > 0 ? '#34d399' : 'transparent',
            }}
          />
        </div>
        <span className="text-lg text-zinc-400 flex-shrink-0">
          {checked}/{goals.length}
        </span>
      </div>

      {goals.length > 0 && (
        <div className="flex flex-col gap-3 mt-2">
          {goals.map((item) => (
            <div key={item.id} className="flex items-center gap-3 group">
              <button
                onClick={() => onToggle(item.id)}
                className="flex items-center gap-3 flex-1 text-left cursor-pointer"
              >
                <div
                  className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded border transition-colors duration-200 ${
                    item.checked
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-zinc-300 bg-white group-hover:border-zinc-400'
                  }`}
                >
                  {item.checked && (
                    <svg
                      className="h-4 w-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                <span
                  className={`text-xl transition-colors duration-200 ${item.checked ? 'line-through text-zinc-400' : 'text-zinc-700'}`}
                >
                  {item.label}
                </span>
              </button>
              {item.checked && (
                <button
                  onClick={() => onDelete(item.id)}
                  className="flex-shrink-0 text-red-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {goals.length < maxGoals && (
        <div className="flex items-center gap-3 mt-1 border-b border-zinc-200 pb-1">
          <div className="flex h-7 w-7 flex-shrink-0 rounded border border-zinc-300 bg-white" />
          <input
            type="text"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onAdd()}
            onBlur={onAdd}
            maxLength={24}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-xl text-zinc-500 placeholder-zinc-400 outline-none"
          />
        </div>
      )}
    </div>
  );
}
