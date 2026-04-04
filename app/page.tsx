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

  const [isCustomizing, setIsCustomizing] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
  const [dir, setDir] = useState<'left' | 'right'>('left');
  const pendingIndex = useRef(0);

  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  // Weekly scan images: index 0 = Latest, 1 = Week 10, etc.
  const [weekImages, setWeekImages] = useState<(string | null)[]>(() => {
    const arr: (string | null)[] = Array(11).fill(null);
    arr[0] = '/images/hGF2wlpk_400x400.jpg'; // default latest
    return arr;
  });
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [journalCardIndex, setJournalCardIndex] = useState(0);
  const [journalPhase, setJournalPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
  const [journalDir, setJournalDir] = useState<'left' | 'right'>('left');
  const [journalCustomizing, setJournalCustomizing] = useState(false);
  const [journalCustomizeHovered, setJournalCustomizeHovered] = useState(false);
  const [comparisonCardIndex, setComparisonCardIndex] = useState(0);
  const [comparisonPhase, setComparisonPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
  const [comparisonDir, setComparisonDir] = useState<'left' | 'right'>('left');
  const [comparisonCustomizing, setComparisonCustomizing] = useState(false);
  const [comparisonCustomizeHovered, setComparisonCustomizeHovered] = useState(false);
  const [compareBeforeWeek, setCompareBeforeWeek] = useState<number>(-1);
  const [compareAfterWeek, setCompareAfterWeek] = useState(0);
  const [blendOpacity, setBlendOpacity] = useState(0.5);

  // Card 2 (red text rect): single shared list, never changes per avatar
  const [sharedGoals, setSharedGoals] = useState<GoalItem[]>([]);
  // Per-avatar goal lists for card 0
  const [goalLists2, setGoalLists2] = useState<GoalItem[][]>([[], [], [], [], []]);  // card 0

  const avatarOptions = ['#d4d4d4', '#fcd34d', '#86efac', '#93c5fd', '#f9a8d4'];

  function handleImageUpload(file: File) {
    const url = URL.createObjectURL(file);
    setIsAnalyzing(true);
    setTimeout(() => {
      setWeekImages(prev => {
        const n = [...prev];
        for (let i = n.length - 1; i > 0; i--) {
          n[i] = n[i - 1];
        }
        n[0] = url;
        return n;
      });
      setSelectedWeek(0);
      setIsAnalyzing(false);
      setUploadModalOpen(false);
    }, 2500);
  }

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

  function navigateJournal(direction: 'left' | 'right') {
    if (journalPhase !== 'idle') return;
    const next = journalCardIndex === 0 ? 1 : 0;
    setJournalDir(direction);
    setJournalPhase('exit');
    setTimeout(() => {
      setJournalCardIndex(next);
      setJournalPhase('enter');
      setTimeout(() => setJournalPhase('idle'), 320);
    }, 260);
  }

  function navigateComparison(direction: 'left' | 'right') {
    if (comparisonPhase !== 'idle') return;
    const next = direction === 'right'
      ? (comparisonCardIndex + 1) % 3
      : (comparisonCardIndex - 1 + 3) % 3;
    setComparisonDir(direction);
    setComparisonPhase('exit');
    setTimeout(() => {
      setComparisonCardIndex(next);
      setComparisonPhase('enter');
      setTimeout(() => setComparisonPhase('idle'), 320);
    }, 260);
  }

  const journalSlideClass =
    journalPhase === 'exit'
      ? journalDir === 'right' ? 'slide-out-left' : 'slide-out-right'
      : journalPhase === 'enter'
      ? journalDir === 'right' ? 'slide-in-from-right' : 'slide-in-from-left'
      : '';

  const comparisonSlideClass =
    comparisonPhase === 'exit'
      ? comparisonDir === 'right' ? 'slide-out-left' : 'slide-out-right'
      : comparisonPhase === 'enter'
      ? comparisonDir === 'right' ? 'slide-in-from-right' : 'slide-in-from-left'
      : '';

  const weekLabels = ['Latest', ...Array.from({ length: 10 }, (_, i) => `Week ${10 - i}`)];

  const mockStatsForWeek = (weekIdx: number) => {
    const base = { Skin: 62, Eyes: 55, Health: 58, Overall: 59 };
    const perWeek = { Skin: 1.2, Eyes: 0.5, Health: 0.8, Overall: 0.9 };
    const weeksFromEnd = 10 - weekIdx;
    return {
      Skin: Math.round(base.Skin + perWeek.Skin * weeksFromEnd),
      Eyes: Math.round(base.Eyes + perWeek.Eyes * weeksFromEnd),
      Health: Math.round(base.Health + perWeek.Health * weeksFromEnd),
      Overall: Math.round(base.Overall + perWeek.Overall * weeksFromEnd),
    };
  };

  const availableWeeks = weekImages
    .map((img, i) => ({ img, i }))
    .filter(w => w.img !== null);

  const effectiveBeforeWeek = compareBeforeWeek === -1
    ? (availableWeeks.length > 1 ? availableWeeks[availableWeeks.length - 1].i : 0)
    : compareBeforeWeek;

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
        .thin-scroll::-webkit-scrollbar { width: 3px; }
        .thin-scroll::-webkit-scrollbar-track { background: transparent; }
        .thin-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 3px; }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.92) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes overlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .modal-enter { animation: modalIn 0.25s cubic-bezier(0.16,1,0.3,1) forwards; }
        .overlay-enter { animation: overlayIn 0.2s ease forwards; }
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
                      {selectedAvatar === 0 ? (
                        <img src="/images/hGF2wlpk_400x400.jpg" alt="" className="w-full h-full object-cover" />
                      ) : (
                        <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                      )}
                    </button>
                    {avatarDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setAvatarDropdownOpen(false)} />
                        <div className="absolute top-9 left-0 bg-white rounded-xl shadow-lg border border-zinc-100 p-2 flex gap-2 z-20">
                          {avatarOptions.map((color, i) => (
                            <button
                              key={i}
                              onClick={() => handleAvatarSelect(i)}
                              className="h-7 w-7 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150 overflow-hidden"
                              style={{
                                background: color,
                                outline: selectedAvatar === i ? '2px solid #3f3f46' : '2px solid transparent',
                                outlineOffset: '2px',
                                transform: selectedAvatar === i ? 'scale(1.15)' : 'scale(1)',
                              }}
                            >
                              {i === 0 ? (
                                <img src="/images/hGF2wlpk_400x400.jpg" alt="" className="w-full h-full object-cover" />
                              ) : (
                                <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                </svg>
                              )}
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
                      {selectedAvatar === 0 ? (
                        <img src="/images/hGF2wlpk_400x400.jpg" alt="" className="w-full h-full object-cover" />
                      ) : (
                        <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                      )}
                    </button>
                    {avatarDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setAvatarDropdownOpen(false)} />
                        <div className="absolute top-9 left-0 bg-white rounded-xl shadow-lg border border-zinc-100 p-2 flex gap-2 z-20">
                          {avatarOptions.map((color, i) => (
                            <button
                              key={i}
                              onClick={() => handleAvatarSelect(i)}
                              className="h-7 w-7 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150 overflow-hidden"
                              style={{
                                background: color,
                                outline: selectedAvatar === i ? '2px solid #3f3f46' : '2px solid transparent',
                                outlineOffset: '2px',
                                transform: selectedAvatar === i ? 'scale(1.15)' : 'scale(1)',
                              }}
                            >
                              {i === 0 ? (
                                <img src="/images/hGF2wlpk_400x400.jpg" alt="" className="w-full h-full object-cover" />
                              ) : (
                                <svg className="h-4 w-4" fill="rgba(255,255,255,0.75)" viewBox="0 0 24 24">
                                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                </svg>
                              )}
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

      {/* Face Progress Cards — far below, requires scroll */}
      <div style={{ marginTop: '80vh' }} className="w-full flex flex-col items-center gap-6">

      {/* Arrows + journal card */}
      <div className="flex items-center gap-4">
        {/* Left arrow */}
        <button
          onClick={() => navigateJournal('right')}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
          style={{
            opacity: journalCustomizing ? 1 : 0,
            pointerEvents: journalCustomizing ? 'auto' : 'none',
            transition: 'opacity 0.3s ease',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Card 0 — empty upload */}
        {journalCardIndex === 0 && (
        <div style={{
          background: '#f5f5f5',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
          borderRadius: '2rem',
          overflow: 'hidden',
          width: '480px',
          height: '480px',
          pointerEvents: journalCustomizing ? 'none' : undefined,
          userSelect: journalCustomizing ? 'none' : undefined,
        }} className={`flex flex-col ${journalCustomizing && journalPhase === 'idle' ? 'jiggle' : ''} ${journalSlideClass}`}>
          <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <svg className="h-5 w-5" style={{ color: '#C9A227' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Face Progress</span>
            </div>
            <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
              View All
            </button>
          </div>
          <div className="border-t border-zinc-200/50" />
          <div className="flex-1 overflow-hidden relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <p className="mb-4 text-lg text-zinc-500 font-medium text-center">Track your facial improvements over time<br/>with weekly scans</p>
              <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer">
                <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload Photo
              </button>
            </div>
          </div>
          <div className="border-t border-zinc-200/30" />
          <div onClick={() => setUploadModalOpen(true)} className="group py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
            <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
              Upload New Image
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        )}

        {/* Card 1 — with image */}
        {journalCardIndex === 1 && (
        <div style={{
          background: '#f5f5f5',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
          borderRadius: '2rem',
          overflow: 'hidden',
          width: '480px',
          height: '480px',
          pointerEvents: journalCustomizing ? 'none' : undefined,
          userSelect: journalCustomizing ? 'none' : undefined,
        }} className={`flex flex-col ${journalCustomizing && journalPhase === 'idle' ? 'jiggle' : ''} ${journalSlideClass}`}>
          <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <svg className="h-5 w-5" style={{ color: '#C9A227' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Face Progress</span>
            </div>
            <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
              View All
            </button>
          </div>
          <div className="border-t border-zinc-200/50" />
          {/* Content */}
          {weekImages.some(img => img !== null) ? (
          <div className="flex-1 overflow-hidden flex" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
            {/* Image — 1:1 square, takes most of the space */}
            <div className="flex-1 p-3 flex items-center justify-center">
              <div className="aspect-square h-full max-w-full rounded-2xl overflow-hidden border border-zinc-200 shadow-sm bg-zinc-200 relative group/img">
                {weekImages[selectedWeek] ? (
                  <>
                    <img src={weekImages[selectedWeek]!} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => {
                        setWeekImages(prev => {
                          const n = [...prev];
                          n.splice(selectedWeek, 1);
                          n.push(null);
                          return n;
                        });
                      }}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover/img:opacity-100 hover:bg-red-500/80 transition-all duration-200 cursor-pointer"
                    >
                      <svg className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="h-12 w-12 text-zinc-400" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
            {/* Right panel — stats + weeks */}
            <div className="w-28 flex flex-col border-l border-zinc-200/50">
              {/* Stats */}
              <div className="px-2 pt-3 pb-2 flex flex-col gap-1.5">
                {[
                  { label: 'Skin', val: '+12%', color: 'text-zinc-600' },
                  { label: 'Eyes', val: '+5%', color: 'text-zinc-600' },
                  { label: 'Health', val: '+8%', color: 'text-zinc-600' },
                  { label: 'Overall', val: '+9%', color: 'text-emerald-500' },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between px-1">
                    <span className="text-sm text-zinc-400">{s.label}</span>
                    <span className={`text-sm font-bold ${s.color}`} style={s.label === 'Overall' ? { textShadow: '0 0 8px rgba(16,185,129,0.6), 0 0 16px rgba(16,185,129,0.3)' } : {}}>{s.val}</span>
                  </div>
                ))}
              </div>
              <div className="h-px bg-zinc-200/50 mx-2" />
              {/* Weeks — scrollable */}
              <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-1.5 thin-scroll">
                {['Latest', ...Array.from({ length: 10 }, (_, i) => `Week ${10 - i}`)].map((week, i) => (
                  <div key={i} onClick={() => setSelectedWeek(i)} className={`relative aspect-square w-full rounded-lg overflow-hidden flex-shrink-0 cursor-pointer group ${selectedWeek === i ? 'border-2 border-zinc-500' : 'border border-zinc-200'}`} style={{ background: '#e4e4e7' }}>
                    {weekImages[i] ? (
                      <img src={weekImages[i]!} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'blur(2px)' }} />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ filter: 'blur(2px)', opacity: 0.35 }}>
                        <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center z-10">
                      <span className="px-2 py-0.5 rounded-full font-semibold bg-zinc-600/70 border-2 border-zinc-400/50 group-hover:bg-zinc-700 group-hover:border-zinc-500 group-hover:shadow-sm transition-all duration-300 ease-in-out" style={{ fontSize: '14px', color: '#ffffff' }}>{week}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          ) : (
          <div className="flex-1 overflow-hidden relative" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <p className="mb-4 text-lg text-zinc-500 font-medium text-center">Track your facial improvements over time<br/>with weekly scans</p>
              <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer">
                <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload Photo
              </button>
            </div>
          </div>
          )}
          {/* Footer */}
          <div className="border-t border-zinc-200/30">
            <div onClick={() => setUploadModalOpen(true)} className="group py-3 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                Upload New Image
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Right arrow */}
        <button
          onClick={() => navigateJournal('right')}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
          style={{
            opacity: journalCustomizing ? 1 : 0,
            pointerEvents: journalCustomizing ? 'auto' : 'none',
            transition: 'opacity 0.3s ease',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Dots */}
      <div
        className="flex items-center gap-2"
        style={{ opacity: journalCustomizing ? 1 : 0, transition: 'opacity 0.3s ease' }}
      >
        <div className="h-2 rounded-full bg-zinc-500 transition-all duration-300" style={{ width: journalCardIndex === 0 ? '20px' : '8px', opacity: journalCardIndex === 0 ? 1 : 0.35 }} />
        <div className="h-2 rounded-full bg-zinc-500 transition-all duration-300" style={{ width: journalCardIndex === 1 ? '20px' : '8px', opacity: journalCardIndex === 1 ? 1 : 0.35 }} />
      </div>

      {/* Journal Customize button */}
      <button
        onClick={() => setJournalCustomizing((v) => !v)}
        onMouseEnter={() => setJournalCustomizeHovered(true)}
        onMouseLeave={() => setJournalCustomizeHovered(false)}
        className="cursor-pointer"
        style={{
          width: '200px',
          background: journalCustomizing
            ? (journalCustomizeHovered ? '#2a2a2a' : '#111111')
            : (journalCustomizeHovered ? '#f0f0f0' : '#fafafa'),
          border: journalCustomizing
            ? '1px solid #111111'
            : (journalCustomizeHovered ? '1px solid #b8b8b8' : '1px solid #d4d4d4'),
          borderRadius: '9999px',
          padding: '14px 48px',
          fontSize: '1.375rem',
          fontWeight: 400,
          color: journalCustomizing ? '#ffffff' : '#2d3748',
          letterSpacing: '-0.01em',
          boxShadow: '0 6px 20px rgba(0,0,0,0.07), 0 2px 6px rgba(0,0,0,0.05)',
          transition: 'background 0.2s ease, border-color 0.2s ease',
        }}
      >
        {journalCustomizing ? 'Done' : 'Customize'}
      </button>

      {/* Face Comparison Card */}
      <div className="flex items-center gap-4 mt-10">
        {/* Left arrow */}
        <button
          onClick={() => navigateComparison('left')}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
          style={{
            opacity: comparisonCustomizing ? 1 : 0,
            pointerEvents: comparisonCustomizing ? 'auto' : 'none',
            transition: 'opacity 0.3s ease',
            position: 'relative',
            zIndex: 10,
          }}
        >
          <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* State 0 — Before / After */}
        {comparisonCardIndex === 0 && (
        <div style={{
          background: '#f5f5f5',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
          borderRadius: '2rem',
          overflow: 'hidden',
          width: '480px',
          height: '480px',
          pointerEvents: comparisonCustomizing ? 'none' : undefined,
          userSelect: comparisonCustomizing ? 'none' : undefined,
        }} className={`flex flex-col ${comparisonCustomizing && comparisonPhase === 'idle' ? 'jiggle' : ''} ${comparisonSlideClass}`}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <svg className="h-5 w-5 text-indigo-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Face Comparison</span>
            </div>
            <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
              View All
            </button>
          </div>
          <div className="border-t border-zinc-200/50" />

          {/* Content */}
          <div className="flex-1 overflow-hidden" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
            {availableWeeks.length >= 2 ? (
              <div className="flex h-full p-4 gap-3">
                {/* Before */}
                <div className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-sm font-medium text-zinc-500">Before</span>
                  <div className="flex-1 w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-200">
                    <img src={weekImages[effectiveBeforeWeek]!} alt="Before" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs text-zinc-400">{weekLabels[effectiveBeforeWeek]}</span>
                </div>
                {/* After */}
                <div className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-sm font-medium text-zinc-500">After</span>
                  <div className="flex-1 w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-200">
                    <img src={weekImages[compareAfterWeek]!} alt="After" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs text-zinc-400">{weekLabels[compareAfterWeek]}</span>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <p className="text-lg text-zinc-500 font-medium text-center px-8">Upload at least 2 scans to compare</p>
                <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer">
                  <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Upload Photo
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-zinc-200/30">
            <div className="group py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
              <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
                Compare Scans
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        )}

  {/* State 1 — Overlay Blend */}
  {comparisonCardIndex === 1 && (
  <div style={{
    background: '#f5f5f5',
    border: '1px solid rgba(255,255,255,0.85)',
    boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
    borderRadius: '2rem',
    overflow: 'hidden',
    width: '480px',
    height: '480px',
    pointerEvents: comparisonCustomizing ? 'none' : undefined,
    userSelect: comparisonCustomizing ? 'none' : undefined,
  }} className={`flex flex-col ${comparisonCustomizing && comparisonPhase === 'idle' ? 'jiggle' : ''} ${comparisonSlideClass}`}>
    {/* Header */}
    <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
          <svg className="h-5 w-5 text-indigo-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Face Comparison</span>
      </div>
      <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
        View All
      </button>
    </div>
    <div className="border-t border-zinc-200/50" />

    {/* Content */}
    <div className="flex-1 overflow-hidden flex flex-col" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
      {availableWeeks.length >= 2 ? (
        <>
          {/* Image overlay area */}
          <div className="flex-1 p-4 pb-2 flex items-center justify-center">
            <div className="relative w-full h-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-200">
              <img src={weekImages[effectiveBeforeWeek]!} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
              <img src={weekImages[compareAfterWeek]!} alt="After" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: blendOpacity }} />
            </div>
          </div>
          {/* Controls */}
          <div className="px-6 pb-3 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 w-12">Before</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={blendOpacity}
                onChange={(e) => setBlendOpacity(parseFloat(e.target.value))}
                className="flex-1 h-1 accent-indigo-500"
              />
              <span className="text-xs text-zinc-400 w-12 text-right">After</span>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <select
                value={effectiveBeforeWeek}
                onChange={(e) => setCompareBeforeWeek(Number(e.target.value))}
                className="text-xs bg-white border border-zinc-200 rounded-lg px-2 py-1 text-zinc-600"
              >
                {availableWeeks.map(w => (
                  <option key={w.i} value={w.i}>{weekLabels[w.i]}</option>
                ))}
              </select>
              <span className="text-xs text-zinc-400">vs</span>
              <select
                value={compareAfterWeek}
                onChange={(e) => setCompareAfterWeek(Number(e.target.value))}
                className="text-xs bg-white border border-zinc-200 rounded-lg px-2 py-1 text-zinc-600"
              >
                {availableWeeks.map(w => (
                  <option key={w.i} value={w.i}>{weekLabels[w.i]}</option>
                ))}
              </select>
            </div>
          </div>
        </>
      ) : (
        <div className="h-full flex flex-col items-center justify-center gap-4">
          <p className="text-lg text-zinc-500 font-medium text-center px-8">Upload at least 2 scans to compare</p>
          <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer">
            <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Upload Photo
          </button>
        </div>
      )}
    </div>

    {/* Footer */}
    <div className="border-t border-zinc-200/30">
      <div className="group py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
        <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
          Compare Scans
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
  )}

  {/* State 2 — Stats Delta */}
  {comparisonCardIndex === 2 && (
  <div style={{
    background: '#f5f5f5',
    border: '1px solid rgba(255,255,255,0.85)',
    boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)',
    borderRadius: '2rem',
    overflow: 'hidden',
    width: '480px',
    height: '480px',
    pointerEvents: comparisonCustomizing ? 'none' : undefined,
    userSelect: comparisonCustomizing ? 'none' : undefined,
  }} className={`flex flex-col ${comparisonCustomizing && comparisonPhase === 'idle' ? 'jiggle' : ''} ${comparisonSlideClass}`}>
    {/* Header */}
    <div className="flex items-center justify-between px-6 py-3 bg-zinc-100/50">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
          <svg className="h-5 w-5 text-indigo-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        <span className="text-2xl tracking-tight text-zinc-900" style={{ fontWeight: 450 }}>Face Comparison</span>
      </div>
      <button className="text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer">
        View All
      </button>
    </div>
    <div className="border-t border-zinc-200/50" />

    {/* Content */}
    <div className="flex-1 overflow-hidden flex flex-col" style={{ background: 'linear-gradient(to right, #fafafa, #f9f9f9)' }}>
      {availableWeeks.length >= 2 ? (() => {
        const beforeStats = mockStatsForWeek(effectiveBeforeWeek);
        const afterStats = mockStatsForWeek(compareAfterWeek);
        const metrics = ['Skin', 'Eyes', 'Health', 'Overall'] as const;
        return (
          <>
            {/* Week selectors */}
            <div className="flex items-center gap-2 justify-center px-6 pt-4 pb-2">
              <select
                value={effectiveBeforeWeek}
                onChange={(e) => setCompareBeforeWeek(Number(e.target.value))}
                className="text-sm bg-white border border-zinc-200 rounded-lg px-3 py-1.5 text-zinc-600"
              >
                {availableWeeks.map(w => (
                  <option key={w.i} value={w.i}>{weekLabels[w.i]}</option>
                ))}
              </select>
              <span className="text-sm text-zinc-400 font-medium">vs</span>
              <select
                value={compareAfterWeek}
                onChange={(e) => setCompareAfterWeek(Number(e.target.value))}
                className="text-sm bg-white border border-zinc-200 rounded-lg px-3 py-1.5 text-zinc-600"
              >
                {availableWeeks.map(w => (
                  <option key={w.i} value={w.i}>{weekLabels[w.i]}</option>
                ))}
              </select>
            </div>

            {/* Stats comparison */}
            <div className="flex-1 flex flex-col justify-center px-8 gap-5">
              {metrics.map((metric) => {
                const delta = afterStats[metric] - beforeStats[metric];
                const isPositive = delta >= 0;
                return (
                  <div key={metric} className="flex items-center gap-4">
                    {/* Before value */}
                    <div className="w-20 text-right">
                      <span className="text-2xl font-semibold text-zinc-700">{beforeStats[metric]}</span>
                    </div>

                    {/* Metric label + delta */}
                    <div className="flex-1 flex flex-col items-center">
                      <span className="text-sm font-medium text-zinc-500 mb-1">{metric}</span>
                      <div className="w-full h-1.5 rounded-full bg-zinc-200 relative overflow-hidden">
                        <div
                          className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${afterStats[metric]}%`,
                            background: metric === 'Overall' ? '#34d399' : '#a1a1aa',
                          }}
                        />
                      </div>
                      <span
                        className="mt-1 text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{
                          background: isPositive ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)',
                          color: isPositive ? '#059669' : '#dc2626',
                        }}
                      >
                        {isPositive ? '+' : ''}{delta}
                      </span>
                    </div>

                    {/* After value */}
                    <div className="w-20">
                      <span className="text-2xl font-semibold text-zinc-700">{afterStats[metric]}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Column labels */}
            <div className="flex items-center justify-between px-12 pb-3">
              <span className="text-xs text-zinc-400 font-medium">{weekLabels[effectiveBeforeWeek]}</span>
              <span className="text-xs text-zinc-400 font-medium">{weekLabels[compareAfterWeek]}</span>
            </div>
          </>
        );
      })() : (
        <div className="h-full flex flex-col items-center justify-center gap-4">
          <p className="text-lg text-zinc-500 font-medium text-center px-8">Upload at least 2 scans to compare</p>
          <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer">
            <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Upload Photo
          </button>
        </div>
      )}
    </div>

    {/* Footer */}
    <div className="border-t border-zinc-200/30">
      <div className="group py-4 flex items-center justify-center bg-[#fafafa] hover:bg-[#f9fafa] transition-colors duration-500 cursor-pointer">
        <button className="flex items-center gap-1 text-sm font-medium text-zinc-500 group-hover:text-zinc-800 transition-colors duration-500 cursor-pointer">
          Compare Scans
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
  )}

  {/* Right arrow */}
  <button
    onClick={() => navigateComparison('right')}
    className="flex items-center justify-center h-10 w-10 rounded-full bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 cursor-pointer flex-shrink-0"
    style={{
      opacity: comparisonCustomizing ? 1 : 0,
      pointerEvents: comparisonCustomizing ? 'auto' : 'none',
      transition: 'opacity 0.3s ease',
      position: 'relative',
      zIndex: 10,
    }}
  >
    <svg className="h-4 w-4 text-zinc-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  </button>
      </div>{/* end flex items-center gap-4 mt-10 */}

{/* Comparison dots */}
<div
  className="flex items-center gap-2"
  style={{ opacity: comparisonCustomizing ? 1 : 0, transition: 'opacity 0.3s ease' }}
>
  <div className="h-2 rounded-full bg-zinc-500 transition-all duration-300" style={{ width: comparisonCardIndex === 0 ? '20px' : '8px', opacity: comparisonCardIndex === 0 ? 1 : 0.35 }} />
  <div className="h-2 rounded-full bg-zinc-500 transition-all duration-300" style={{ width: comparisonCardIndex === 1 ? '20px' : '8px', opacity: comparisonCardIndex === 1 ? 1 : 0.35 }} />
  <div className="h-2 rounded-full bg-zinc-500 transition-all duration-300" style={{ width: comparisonCardIndex === 2 ? '20px' : '8px', opacity: comparisonCardIndex === 2 ? 1 : 0.35 }} />
</div>

{/* Comparison Customize button */}
<button
  onClick={() => setComparisonCustomizing((v) => !v)}
  onMouseEnter={() => setComparisonCustomizeHovered(true)}
  onMouseLeave={() => setComparisonCustomizeHovered(false)}
  className="cursor-pointer"
  style={{
    width: '200px',
    background: comparisonCustomizing
      ? (comparisonCustomizeHovered ? '#2a2a2a' : '#111111')
      : (comparisonCustomizeHovered ? '#f0f0f0' : '#fafafa'),
    border: comparisonCustomizing
      ? '1px solid #111111'
      : (comparisonCustomizeHovered ? '1px solid #b8b8b8' : '1px solid #d4d4d4'),
    borderRadius: '9999px',
    padding: '14px 48px',
    fontSize: '1.375rem',
    fontWeight: 400,
    color: comparisonCustomizing ? '#ffffff' : '#2d3748',
    letterSpacing: '-0.01em',
    boxShadow: '0 6px 20px rgba(0,0,0,0.07), 0 2px 6px rgba(0,0,0,0.05)',
    transition: 'background 0.2s ease, border-color 0.2s ease',
  }}
>
  {comparisonCustomizing ? 'Done' : 'Customize'}
</button>

      </div>{/* end marginTop: 80vh wrapper */}
      <div style={{ height: '60vh' }} />

      {/* Upload modal */}
      {uploadModalOpen && (
        <>
          <div className="fixed inset-0 z-40 overlay-enter" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} onClick={() => { if (!isAnalyzing) { setUploadModalOpen(false); setIsDragging(false); } }} />
          <div className="fixed inset-0 z-50 flex items-center justify-center modal-enter" onClick={() => { if (!isAnalyzing) { setUploadModalOpen(false); setIsDragging(false); } }}>
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handleImageUpload(f); }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: isDragging ? '#fefce8' : '#f5f5f5',
                border: isDragging ? '2px dashed #C9A227' : '1px solid rgba(255,255,255,0.85)',
                boxShadow: isDragging
                  ? '0 8px 40px rgba(201,162,39,0.2), 0 0 0 4px rgba(201,162,39,0.1)'
                  : '0 8px 40px rgba(0,0,0,0.18), 0 2px 12px rgba(0,0,0,0.08)',
                borderRadius: '2rem',
                width: '420px',
                padding: '44px 36px',
                transition: 'all 0.25s ease',
                transform: isDragging ? 'scale(1.02)' : 'scale(1)',
              }}
              className="flex flex-col items-center gap-6"
            >
              {isAnalyzing ? (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-zinc-100">
                  <div className="h-8 w-8 rounded-full border-2 border-zinc-200 animate-spin" style={{ borderTopColor: '#C9A227' }} />
                </div>
                <div className="text-center">
                  <p className="text-xl font-semibold text-zinc-900">Analyzing changes...</p>
                  <p className="text-base text-zinc-500 mt-2">Comparing with your previous scans</p>
                </div>
              </>
              ) : (
              <>
                {/* Icon */}
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm border transition-all duration-250" style={{
                  background: isDragging ? '#fef9c3' : '#ffffff',
                  borderColor: isDragging ? '#C9A227' : 'rgba(244,244,245,1)',
                }}>
                  <svg className="h-8 w-8 transition-transform duration-250" style={{ color: '#C9A227', transform: isDragging ? 'translateY(-4px)' : 'translateY(0)' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                </div>

                {/* Text */}
                <div className="text-center">
                  <p className="text-xl font-semibold transition-colors duration-250" style={{ color: isDragging ? '#92400e' : '#18181b' }}>{isDragging ? 'Drop your image here' : 'Upload a new scan'}</p>
                  <p className="text-base text-zinc-500 mt-2">Drag and drop your image here, or browse to select a file from your device.</p>
                </div>

                {/* File type note */}
                <p className="text-sm text-zinc-400">Supported formats: PNG, JPEG, JPG, WEBP</p>

                {/* Hidden input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }}
                />

                {/* Browse button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-base font-semibold bg-white border border-zinc-200 rounded-xl px-8 py-3 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer"
                  style={{ color: '#C9A227' }}
                >
                  Browse Files
                </button>

                {/* Close */}
                <button
                  onClick={() => { setUploadModalOpen(false); setIsDragging(false); }}
                  className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

