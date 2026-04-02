'use client';

import { useState, useEffect, useRef } from 'react';

type Rec = {
  icon: React.ReactNode;
  title: string;
  description: string;
  action: string;
};

type GoalItem = {
  id: number;
  label: string;
  checked: boolean;
};

type JournalEntry = {
  id: number;
  text: string;
  date: string;
};

const surgeryRec: Rec = {
  icon: <span className="text-base font-semibold text-zinc-400">3</span>,
  title: 'Surgical Enhancement',
  description: 'Consult a board-certified surgeon for lasting structural improvements.',
  action: 'Learn More',
};

type AvatarProfile = {
  recs: Rec[];
  goalPlaceholder: string;
};

const avatarProfiles: AvatarProfile[] = [
  {
    recs: [
      { icon: <span className="text-base font-semibold text-zinc-400">1</span>, title: 'Grow out your beard', description: 'A fuller beard adds width to your jaw, improving overall facial balance.', action: 'Simulate' },
      { icon: <span className="text-base font-semibold text-zinc-400">2</span>, title: 'Darken your eyebrows', description: 'Bolder brows frame your eyes and create stronger facial contrast.', action: 'Simulate' },
      surgeryRec,
    ],
    goalPlaceholder: 'Start using eyebrow serum...',
  },
  {
    recs: [
      { icon: <span className="text-base font-semibold text-zinc-400">1</span>, title: 'Use a vitamin C serum', description: 'Brightens skin tone and reduces dark spots for a more even complexion.', action: 'Simulate' },
      { icon: <span className="text-base font-semibold text-zinc-400">2</span>, title: 'Add a jade roller', description: 'Reduces puffiness and improves circulation for a more sculpted look.', action: 'Simulate' },
      surgeryRec,
    ],
    goalPlaceholder: 'Add vitamin C serum daily...',
  },
  {
    recs: [
      { icon: <span className="text-base font-semibold text-zinc-400">1</span>, title: 'Try contouring makeup', description: 'Sculpts and defines facial structure without any permanent changes.', action: 'Simulate' },
      { icon: <span className="text-base font-semibold text-zinc-400">2</span>, title: 'Use hyaluronic moisturizer', description: 'Plumps skin and reduces fine lines for a more youthful appearance.', action: 'Simulate' },
      surgeryRec,
    ],
    goalPlaceholder: 'Start contouring routine...',
  },
  {
    recs: [
      { icon: <span className="text-base font-semibold text-zinc-400">1</span>, title: 'Style hair with volume', description: 'Adding height and volume on top elongates facial proportions naturally.', action: 'Simulate' },
      { icon: <span className="text-base font-semibold text-zinc-400">2</span>, title: 'Use under-eye patches', description: 'Reduces dark circles and puffiness, brightening your overall look.', action: 'Simulate' },
      surgeryRec,
    ],
    goalPlaceholder: 'Try volumizing hair products...',
  },
  {
    recs: [
      { icon: <span className="text-base font-semibold text-zinc-400">1</span>, title: 'Apply retinol night cream', description: 'Smooths skin texture and promotes collagen for a firmer complexion.', action: 'Simulate' },
      { icon: <span className="text-base font-semibold text-zinc-400">2</span>, title: 'Shape brows with a kit', description: 'Well-groomed brows lift the eye area and enhance facial symmetry.', action: 'Simulate' },
      surgeryRec,
    ],
    goalPlaceholder: 'Add retinol to night routine...',
  },
];

function RecommendationRow({ rec, isLast }: { rec: Rec; isLast: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 px-6 py-2 ${!isLast ? 'border-b border-zinc-200/50' : ''}`}>
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white shadow-sm border border-zinc-100">
          {rec.icon}
        </div>
        <div>
          <p className="text-lg font-medium text-zinc-800 leading-snug">{rec.title}</p>
          <p className="text-base text-zinc-400 mt-0.5 leading-snug">{rec.description}</p>
        </div>
      </div>
      <button className="flex-shrink-0 text-base font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg px-4 py-2 hover:bg-zinc-100 hover:border-zinc-300 hover:text-zinc-900 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer">
        {rec.action}
      </button>
    </div>
  );
}

const MAX_GOALS = 6;

function LoadingOverlay() {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
      <div className="h-8 w-8 rounded-full border-2 border-zinc-200 border-t-zinc-500 animate-spin" />
    </div>
  );
}

export default function Home() {
  const [draft, setDraft] = useState('');
  const [draft2, setDraft2] = useState('');
  const [journalDraft, setJournalDraft] = useState('');

  const [isCustomizing, setIsCustomizing] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
  const [dir, setDir] = useState<'left' | 'right'>('left');
  const pendingIndex = useRef(0);

  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Card 2 (red text rect): single shared list, never changes per avatar
  const [sharedGoals, setSharedGoals] = useState<GoalItem[]>([]);
  // Per-avatar goal lists for card 0
  const [goalLists2, setGoalLists2] = useState<GoalItem[][]>([[], [], [], [], []]);  // card 0
  const [journalLists, setJournalLists] = useState<JournalEntry[][]>([[], [], [], [], []]);

  const avatarOptions = ['#d4d4d4', '#fcd34d', '#86efac', '#93c5fd', '#f9a8d4'];

  function handleAvatarSelect(i: number) {
    setSelectedAvatar(i);
    setAvatarDropdownOpen(false);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  }
  const [customizeHovered, setCustomizeHovered] = useState(false);

  useEffect(() => {
    try {
      const gl = localStorage.getItem('sharedGoals');
      if (gl) setSharedGoals(JSON.parse(gl));
      const gl2 = localStorage.getItem('goalLists2');
      if (gl2) setGoalLists2(JSON.parse(gl2));
      const jl = localStorage.getItem('journalLists');
      if (jl) setJournalLists(JSON.parse(jl));
      const ci = localStorage.getItem('cardIndex');
      if (ci) setCardIndex(Number(ci));
      const sa = localStorage.getItem('selectedAvatar');
      if (sa !== null) setSelectedAvatar(Number(sa));
    } catch {}
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('sharedGoals', JSON.stringify(sharedGoals));
  }, [isHydrated, sharedGoals]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('goalLists2', JSON.stringify(goalLists2));
  }, [isHydrated, goalLists2]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('journalLists', JSON.stringify(journalLists));
  }, [isHydrated, journalLists]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('cardIndex', String(cardIndex));
  }, [isHydrated, cardIndex]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('selectedAvatar', String(selectedAvatar));
  }, [isHydrated, selectedAvatar]);

  // Card 2 goal helpers (shared, avatar-independent)
  function addItem() {
    const label = draft.trim();
    if (!label || sharedGoals.length >= MAX_GOALS) return;
    setSharedGoals(prev => [...prev, { id: Date.now(), label, checked: false }]);
    setDraft('');
  }
  function toggleItem(id: number) {
    setSharedGoals(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  }
  function deleteItem(id: number) {
    setSharedGoals(prev => prev.filter(item => item.id !== id));
  }

  // Card 0 goal helpers
  function addItem2() {
    const label = draft2.trim();
    if (!label || goalLists2[selectedAvatar].length >= MAX_GOALS) return;
    setGoalLists2(prev => { const n = prev.map(l => [...l]); n[selectedAvatar] = [...n[selectedAvatar], { id: Date.now(), label, checked: false }]; return n; });
    setDraft2('');
  }
  function toggleItem2(id: number) {
    setGoalLists2(prev => { const n = prev.map(l => [...l]); n[selectedAvatar] = n[selectedAvatar].map(item => item.id === id ? { ...item, checked: !item.checked } : item); return n; });
  }
  function deleteItem2(id: number) {
    setGoalLists2(prev => { const n = prev.map(l => [...l]); n[selectedAvatar] = n[selectedAvatar].filter(item => item.id !== id); return n; });
  }

  // Journal helpers
  function addJournalEntry() {
    const text = journalDraft.trim();
    if (!text) return;
    const entry: JournalEntry = {
      id: Date.now(),
      text,
      date: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
    };
    setJournalLists(prev => { const n = prev.map(l => [...l]); n[selectedAvatar] = [entry, ...n[selectedAvatar]]; return n; });
    setJournalDraft('');
  }

  function navigate(direction: 'left' | 'right') {
    if (phase !== 'idle') return;
    const next = direction === 'right' ? (cardIndex + 1) % 4 : (cardIndex - 1 + 4) % 4;
    pendingIndex.current = next;
    setDir(direction);
    setPhase('exit');
    setTimeout(() => {
      setCardIndex(next);
      setPhase('enter');
      setTimeout(() => setPhase('idle'), 320);
    }, 260);
  }

  const slideClass =
    phase === 'exit'
      ? dir === 'right' ? 'slide-out-left' : 'slide-out-right'
      : phase === 'enter'
      ? dir === 'right' ? 'slide-in-from-right' : 'slide-in-from-left'
      : '';

  const cardBaseClass = (extra?: string) =>
    `w-full rounded-[2rem] overflow-hidden ${isCustomizing && phase === 'idle' ? 'jiggle' : ''} ${slideClass} ${extra ?? ''}`.trim();

  const cardStyle = {
    background: '#f5f5f5',
    border: '1px solid rgba(255,255,255,0.85)',
    boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
    pointerEvents: isCustomizing ? 'none' as const : undefined,
    userSelect: isCustomizing ? 'none' as const : undefined,
  };

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-zinc-100 p-8 pt-64">
      <style>{`
        @keyframes hover-bounce {
          0%   { transform: translateY(0px); }
          50%  { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        .jiggle { animation: hover-bounce 2s cubic-bezier(0.45, 0, 0.55, 1) infinite; transform-origin: center; }

        @keyframes slideOutLeft {
          from { transform: translateX(0) scale(1); opacity: 1; }
          to   { transform: translateX(-48px) scale(0.88); opacity: 0; }
        }
        @keyframes slideOutRight {
          from { transform: translateX(0) scale(1); opacity: 1; }
          to   { transform: translateX(48px) scale(0.88); opacity: 0; }
        }
        @keyframes slideInFromRight {
          from { transform: translateX(32px) scale(0.88); opacity: 0; }
          to   { transform: translateX(0) scale(1); opacity: 1; }
        }
        @keyframes slideInFromLeft {
          from { transform: translateX(-32px) scale(0.88); opacity: 0; }
          to   { transform: translateX(0) scale(1); opacity: 1; }
        }
        .slide-out-left    { animation: slideOutLeft    0.26s ease forwards; }
        .slide-out-right   { animation: slideOutRight   0.26s ease forwards; }
        .slide-in-from-right { animation: slideInFromRight 0.35s cubic-bezier(0.25,0,0,1) forwards; }
        .slide-in-from-left  { animation: slideInFromLeft  0.35s cubic-bezier(0.25,0,0,1) forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .fade-in { animation: fadeIn 0.25s ease forwards; }
      `}</style>

      {/* Card row: arrows + active card */}
      <div className="flex items-center gap-4 w-full justify-center">

        {/* Left arrow */}
        <button
          onClick={() => navigate('left')}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
          style={{
            opacity: isCustomizing ? 1 : 0,
            pointerEvents: isCustomizing ? 'auto' : 'none',
            transition: 'opacity 0.3s ease, background-color 0.2s ease, border-color 0.2s ease',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>


        {/* Rectangle card */}
        {cardIndex === 0 && (
          <div className={cardBaseClass()} style={{ ...cardStyle, maxWidth: '960px' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Recommendations</span>
              </div>
              <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
                View All
              </button>
            </div>

            <div className="border-t border-zinc-200/50" />

            {/* Two-column content */}
            <div className="flex flex-col md:flex-row relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
              {isLoading && <LoadingOverlay />}
              {/* Left — Recommendations */}
              <div className="flex-1 pt-3 pb-1">
                <div className="flex items-center gap-2 mb-2 px-6 relative z-[20]">
                  <div className="relative flex-shrink-0">
                    <button
                      onClick={() => setAvatarDropdownOpen((v) => !v)}
                      className="h-7 w-7 rounded-full overflow-hidden border-2 border-zinc-200 hover:border-zinc-400 transition-colors cursor-pointer flex-shrink-0 flex items-center justify-center"
                      style={{ background: avatarOptions[selectedAvatar] }}
                    >
                      <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </button>
                    {avatarDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setAvatarDropdownOpen(false)} />
                        <div className="absolute top-9 left-0 bg-white rounded-xl shadow-lg border border-zinc-100 p-2 flex gap-2 z-20">
                          {avatarOptions.map((color, i) => (
                            <button
                              key={i}
                              onClick={() => handleAvatarSelect(i)}
                              className="h-7 w-7 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150"
                              style={{
                                background: color,
                                outline: selectedAvatar === i ? '2px solid #3f3f46' : '2px solid transparent',
                                outlineOffset: '2px',
                                transform: selectedAvatar === i ? 'scale(1.15)' : 'scale(1)',
                              }}
                            >
                              <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                              </svg>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-lg text-zinc-400">Personalized next steps based on your latest scans</p>
                </div>
                <div>
                  {avatarProfiles[selectedAvatar].recs.map((rec, i) => (
                    <RecommendationRow key={i} rec={rec} isLast={i === avatarProfiles[selectedAvatar].recs.length - 1} />
                  ))}
                </div>
              </div>

              <div className="hidden md:block w-px bg-zinc-200/50" />
              <div className="md:hidden h-px bg-zinc-200/40 mx-6" />

              {/* Right — Goals (card 2 independent state) */}
              <div className="w-full md:w-96 px-8 pt-4 pb-3 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-medium text-zinc-900">Action Plan</h2>
                  <div className="flex-1 h-1 rounded-full bg-zinc-200/70 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: goalLists2[selectedAvatar].length
                          ? `${(goalLists2[selectedAvatar].filter((i) => i.checked).length / goalLists2[selectedAvatar].length) * 100}%`
                          : '0%',
                        background: goalLists2[selectedAvatar].filter((i) => i.checked).length > 0 ? '#34d399' : 'transparent',
                      }}
                    />
                  </div>
                  <span className="text-lg text-zinc-400 flex-shrink-0">
                    {goalLists2[selectedAvatar].filter((i) => i.checked).length}/{goalLists2[selectedAvatar].length}
                  </span>
                </div>

                {goalLists2[selectedAvatar].length > 0 && (
                  <div className="flex flex-col gap-3 mt-2">
                    {goalLists2[selectedAvatar].map((item) => (
                      <div key={item.id} className="flex items-center gap-3 group">
                        <button
                          onClick={() => toggleItem2(item.id)}
                          className="flex items-center gap-3 flex-1 text-left cursor-pointer"
                        >
                          <div className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded border transition-colors duration-200 ${
                            item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-300 bg-white group-hover:border-zinc-400'
                          }`}>
                            {item.checked && (
                              <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className={`text-xl transition-colors duration-200 ${item.checked ? 'line-through text-zinc-400' : 'text-zinc-700'}`}>
                            {item.label}
                          </span>
                        </button>
                        {item.checked && (
                          <button
                            onClick={() => deleteItem2(item.id)}
                            className="flex-shrink-0 text-red-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {goalLists2[selectedAvatar].length < MAX_GOALS && (
                  <div className="flex items-center gap-3 mt-1 border-b border-zinc-200 pb-1">
                    <div className="flex h-7 w-7 flex-shrink-0 rounded border border-zinc-300 bg-white" />
                    <input
                      type="text"
                      value={draft2}
                      onChange={(e) => setDraft2(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addItem2()}
                      onBlur={addItem2}
                      maxLength={24}
                      placeholder={avatarProfiles[selectedAvatar].goalPlaceholder}
                      className="flex-1 bg-transparent text-xl text-zinc-500 placeholder-zinc-400 outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="group border-t border-zinc-200/30 py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                View All
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Square card — recommendations only */}
        {cardIndex === 1 && (
          <div className={cardBaseClass()} style={{ ...cardStyle, maxWidth: '480px' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Recommendations</span>
              </div>
              <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
                View All
              </button>
            </div>

            <div className="border-t border-zinc-200/50" />

            {/* Content */}
            <div className="relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
              {isLoading && <LoadingOverlay />}
              <div className="pt-4 pb-2">
                <div className="flex items-center gap-2 mb-3 px-6 relative z-[20]">
                  <div className="relative flex-shrink-0">
                    <button
                      onClick={() => setAvatarDropdownOpen((v) => !v)}
                      className="h-7 w-7 rounded-full overflow-hidden border-2 border-zinc-200 hover:border-zinc-400 transition-colors cursor-pointer flex-shrink-0 flex items-center justify-center"
                      style={{ background: avatarOptions[selectedAvatar] }}
                    >
                      <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </button>
                    {avatarDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setAvatarDropdownOpen(false)} />
                        <div className="absolute top-9 left-0 bg-white rounded-xl shadow-lg border border-zinc-100 p-2 flex gap-2 z-20">
                          {avatarOptions.map((color, i) => (
                            <button
                              key={i}
                              onClick={() => handleAvatarSelect(i)}
                              className="h-7 w-7 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150"
                              style={{
                                background: color,
                                outline: selectedAvatar === i ? '2px solid #3f3f46' : '2px solid transparent',
                                outlineOffset: '2px',
                                transform: selectedAvatar === i ? 'scale(1.15)' : 'scale(1)',
                              }}
                            >
                              <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                              </svg>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-base text-zinc-400">Personalized next steps based on your latest scans</p>
                </div>
                <div>
                  {avatarProfiles[selectedAvatar].recs.map((rec, i) => (
                    <RecommendationRow key={i} rec={rec} isLast={i === avatarProfiles[selectedAvatar].recs.length - 1} />
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="group border-t border-zinc-200/30 py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                View All
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Rectangle card — red subtext variant */}
        {cardIndex === 2 && (
          <div className={cardBaseClass()} style={{ ...cardStyle, maxWidth: '960px' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Recommendations</span>
              </div>
              <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
                View All
              </button>
            </div>

            <div className="border-t border-zinc-200/50" />

            {/* Two-column content */}
            <div className="flex flex-col md:flex-row relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
              {isLoading && <LoadingOverlay />}
              {/* Left — Recommendations (blurred) */}
              <div className="flex-1 pt-3 pb-1 relative">
                <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none' }}>
                  <p className="text-lg text-zinc-400 mb-2 px-6">
                    Personalized next steps based on your latest scans
                  </p>
                  <div>
                    {avatarProfiles[selectedAvatar].recs.map((rec, i) => (
                      <RecommendationRow key={i} rec={rec} isLast={i === avatarProfiles[selectedAvatar].recs.length - 1} />
                    ))}
                  </div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center px-8">
                  <div style={{
                    background: '#fff',
                    border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '1rem',
                    padding: '14px 20px',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 6px rgba(0,0,0,0.06)',
                  }} className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <svg className="flex-shrink-0 h-5 w-5" fill="none" stroke="#ef4444" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                      </svg>
                      <p className="text-base font-medium leading-snug" style={{ color: '#ef4444' }}>
                        Complete your first scan to unlock personalized recommendations
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg px-4 py-2 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer">
                        Scan your face
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden md:block w-px bg-zinc-200/50" />
              <div className="md:hidden h-px bg-zinc-200/40 mx-6" />

              {/* Right — Goals */}
              <div className="w-full md:w-96 px-8 pt-4 pb-3 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-medium text-zinc-900">Action Plan</h2>
                  <div className="flex-1 h-1 rounded-full bg-zinc-200/70 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: sharedGoals.length
                          ? `${(sharedGoals.filter((i) => i.checked).length / sharedGoals.length) * 100}%`
                          : '0%',
                        background: sharedGoals.filter((i) => i.checked).length > 0 ? '#34d399' : 'transparent',
                      }}
                    />
                  </div>
                  <span className="text-lg text-zinc-400 flex-shrink-0">
                    {sharedGoals.filter((i) => i.checked).length}/{sharedGoals.length}
                  </span>
                </div>

                {sharedGoals.length > 0 && (
                  <div className="flex flex-col gap-3 mt-2">
                    {sharedGoals.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 group">
                        <button
                          onClick={() => toggleItem(item.id)}
                          className="flex items-center gap-3 flex-1 text-left cursor-pointer"
                        >
                          <div className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded border transition-colors duration-200 ${
                            item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-300 bg-white group-hover:border-zinc-400'
                          }`}>
                            {item.checked && (
                              <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className={`text-xl transition-colors duration-200 ${item.checked ? 'line-through text-zinc-400' : 'text-zinc-700'}`}>
                            {item.label}
                          </span>
                        </button>
                        {item.checked && (
                          <button
                            onClick={() => deleteItem(item.id)}
                            className="flex-shrink-0 text-red-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sharedGoals.length < MAX_GOALS && (
                  <div className="flex items-center gap-3 mt-1 border-b border-zinc-200 pb-1">
                    <div className="flex h-7 w-7 flex-shrink-0 rounded border border-zinc-300 bg-white" />
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addItem()}
                      onBlur={addItem}
                      maxLength={24}
                      placeholder="New goal..."
                      className="flex-1 bg-transparent text-xl text-zinc-500 placeholder-zinc-400 outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="group border-t border-zinc-200/30 py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                View All
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Square card — blurred with red overlay */}
        {cardIndex === 3 && (
          <div className={cardBaseClass()} style={{ ...cardStyle, maxWidth: '480px' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline strokeLinecap="round" strokeLinejoin="round" points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Recommendations</span>
              </div>
              <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
                View All
              </button>
            </div>

            <div className="border-t border-zinc-200/50" />

            {/* Content — blurred with overlay */}
            <div className="relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
              {isLoading && <LoadingOverlay />}
              <div className="pt-4 pb-2 relative">
                <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none' }}>
                  <p className="text-base text-zinc-400 mb-3 px-6">
                    Personalized next steps based on your latest scans
                  </p>
                  <div>
                    {avatarProfiles[selectedAvatar].recs.map((rec, i) => (
                      <RecommendationRow key={i} rec={rec} isLast={i === avatarProfiles[selectedAvatar].recs.length - 1} />
                    ))}
                  </div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center px-8">
                  <div style={{
                    background: '#fff',
                    border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '1rem',
                    padding: '14px 20px',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 6px rgba(0,0,0,0.06)',
                  }} className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <svg className="flex-shrink-0 h-5 w-5" fill="none" stroke="#ef4444" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                      </svg>
                      <p className="text-base font-medium leading-snug" style={{ color: '#ef4444' }}>
                        Complete your first scan to unlock personalized recommendations
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg px-4 py-2 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer">
                        Scan your face
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="group border-t border-zinc-200/30 py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                View All
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Right arrow */}
        <button
          onClick={() => navigate('right')}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
          style={{
            opacity: isCustomizing ? 1 : 0,
            pointerEvents: isCustomizing ? 'auto' : 'none',
            transition: 'opacity 0.3s ease, background-color 0.2s ease, border-color 0.2s ease',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>

      </div>

      {/* Dots indicator */}
      <div
        className="flex items-center gap-2"
        style={{ opacity: isCustomizing ? 1 : 0, transition: 'opacity 0.3s ease' }}
      >
        <div
          className="h-2 rounded-full bg-zinc-500 transition-all duration-300"
          style={{ width: cardIndex === 0 ? '20px' : '8px', opacity: cardIndex === 0 ? 1 : 0.35 }}
        />
        <div
          className="h-2 rounded-full bg-zinc-500 transition-all duration-300"
          style={{ width: cardIndex === 1 ? '20px' : '8px', opacity: cardIndex === 1 ? 1 : 0.35 }}
        />
        <div
          className="h-2 rounded-full bg-zinc-500 transition-all duration-300"
          style={{ width: cardIndex === 2 ? '20px' : '8px', opacity: cardIndex === 2 ? 1 : 0.35 }}
        />
        <div
          className="h-2 rounded-full bg-zinc-500 transition-all duration-300"
          style={{ width: cardIndex === 3 ? '20px' : '8px', opacity: cardIndex === 3 ? 1 : 0.35 }}
        />
      </div>

      {/* Customize button */}
      <button
        onClick={() => setIsCustomizing((v) => !v)}
        onMouseEnter={() => setCustomizeHovered(true)}
        onMouseLeave={() => setCustomizeHovered(false)}
        className="cursor-pointer"
        style={{
          width: '200px',
          background: isCustomizing
            ? (customizeHovered ? '#2a2a2a' : '#111111')
            : (customizeHovered ? '#f0f0f0' : '#fafafa'),
          border: isCustomizing
            ? '1px solid #111111'
            : (customizeHovered ? '1px solid #b8b8b8' : '1px solid #d4d4d4'),
          borderRadius: '9999px',
          padding: '14px 48px',
          fontSize: '1.375rem',
          fontWeight: 400,
          color: isCustomizing ? '#ffffff' : '#2d3748',
          letterSpacing: '-0.01em',
          boxShadow: '0 6px 20px rgba(0,0,0,0.07), 0 2px 6px rgba(0,0,0,0.05)',
          transition: 'background 0.2s ease, border-color 0.2s ease',
        }}
      >
        {isCustomizing ? 'Done' : 'Customize'}
      </button>

      {/* Personal Journal Card — far below, requires scroll */}
      <div style={{ marginTop: '80vh' }} className="w-full flex flex-col items-center">
      <div style={{
        background: '#f5f5f5',
        border: '1px solid rgba(255,255,255,0.85)',
        boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
        borderRadius: '2rem',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '480px',
      }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
              <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Personal Journal</span>
          </div>
          <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
            View All
          </button>
        </div>

        <div className="border-t border-zinc-200/50" />

        {/* Content */}
        <div style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
          <div className="px-6 pt-4 pb-3">
            {/* Date label */}
            {isHydrated && (
              <p className="text-sm text-zinc-400 mb-3">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            )}

            {/* Textarea */}
            <textarea
              value={journalDraft}
              onChange={(e) => setJournalDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addJournalEntry(); }}
              placeholder="Write something today..."
              className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-base text-zinc-700 placeholder-zinc-400 outline-none resize-none transition-colors"
              style={{ minHeight: '88px' }}
            />

            {/* Save row */}
            <div className="flex items-center justify-between mt-2 mb-1">
              <span className="text-xs text-zinc-400">⌘ + Enter to save</span>
              <button
                onClick={addJournalEntry}
                className="text-sm font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg px-4 py-1.5 hover:bg-zinc-50 hover:border-zinc-300 hover:text-zinc-900 active:scale-95 transition-all duration-150 cursor-pointer"
              >
                Save entry
              </button>
            </div>

            {/* Past entries */}
            {journalLists[selectedAvatar].length > 0 && (
              <div className="flex flex-col gap-3 border-t border-zinc-200/50 pt-3 mt-2">
                {journalLists[selectedAvatar].slice(0, 3).map((entry) => (
                  <div key={entry.id} className="flex flex-col gap-0.5">
                    <p className="text-xs text-zinc-400">{entry.date}</p>
                    <p className="text-sm text-zinc-700 leading-snug">{entry.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-zinc-200/30" />

        {/* Footer */}
        <div className="group py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
          <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
            View All
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      </div>
      <div style={{ height: '60vh' }} />
    </div>
  );
}

