'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useCarousel, useCarouselToggle } from '@/hooks/useCarousel';
import { CardShell } from '@/components/CardShell';
import { CardHeader } from '@/components/CardHeader';
import { CardFooter } from '@/components/CardFooter';
import { CarouselArrow } from '@/components/CarouselArrow';
import { DotsIndicator } from '@/components/DotsIndicator';
import { CustomizeButton } from '@/components/CustomizeButton';
import { GoalList } from '@/components/GoalList';
import { AvatarSelector } from '@/components/AvatarSelector';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { UploadModal } from '@/components/UploadModal';

/* ───── Types ───── */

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

type AvatarProfile = {
  recs: Rec[];
  goalPlaceholder: string;
};

/* ───── Constants ───── */

const MAX_GOALS = 6;
const AVATAR_COLORS = ['#d4d4d4', '#fcd34d', '#86efac', '#93c5fd', '#f9a8d4'];

const CONTENT_BG = { background: 'linear-gradient(to right, #fafafa, #f9f9f9)' } as const;

const surgeryRec: Rec = {
  icon: <span className="text-base font-semibold text-zinc-400">3</span>,
  title: 'Surgical Enhancement',
  description: 'Consult a board-certified surgeon for lasting structural improvements.',
  action: 'Learn More',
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

/* ───── Icons ───── */

const icons = {
  recommendations: (
    <svg className="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <polyline strokeLinecap="round" strokeLinejoin="round" points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline strokeLinecap="round" strokeLinejoin="round" points="16 7 22 7 22 13" />
    </svg>
  ),
  quickOverview: (
    <svg className="h-5 w-5 text-violet-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 01-1.591.659H9.061a2.25 2.25 0 01-1.591-.659L5 14.5m14 0V17a2.25 2.25 0 01-2.25 2.25H7.25A2.25 2.25 0 015 17v-2.5" />
    </svg>
  ),
  faceProgress: (
    <svg className="h-5 w-5" style={{ color: '#C9A227' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  faceInsights: (
    <svg className="h-5 w-5 text-violet-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  weeklyProgress: (
    <svg className="h-5 w-5" fill="none" stroke="#0891b2" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h2v8H3zM9 9h2v12H9zM15 5h2v16h-2zM21 10h2v11h-2z" />
    </svg>
  ),
  bodyAnalysis: (
    <svg className="h-5 w-5" fill="none" stroke="#e11d48" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a3 3 0 100 6 3 3 0 000-6zM12 8v4m0 0l-3 8m3-8l3 8m-8-6h10" />
    </svg>
  ),
};

/* ───── Small sub-components ───── */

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

function ScanLockedOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-8">
      <div
        style={{
          background: '#fff',
          border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '1rem',
          padding: '14px 20px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 6px rgba(0,0,0,0.06)',
        }}
        className="flex flex-col gap-3"
      >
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
  );
}

function RecommendationsList({
  recs,
  selectedAvatar,
  avatarDropdownOpen,
  onAvatarToggle,
  onAvatarSelect,
  isLoading,
  blurred = false,
  subtitle,
}: {
  recs: Rec[];
  selectedAvatar: number;
  avatarDropdownOpen: boolean;
  onAvatarToggle: () => void;
  onAvatarSelect: (i: number) => void;
  isLoading: boolean;
  blurred?: boolean;
  subtitle: string;
}) {
  const content = (
    <>
      <div className="flex items-center gap-2 mb-2 px-6 relative z-[20]">
        {!blurred && (
          <AvatarSelector
            options={AVATAR_COLORS}
            selected={selectedAvatar}
            isOpen={avatarDropdownOpen}
            onToggle={onAvatarToggle}
            onSelect={onAvatarSelect}
          />
        )}
        <p className={`${blurred ? 'text-lg' : 'text-lg'} text-zinc-400`}>{subtitle}</p>
      </div>
      <div>
        {recs.map((rec, i) => (
          <RecommendationRow key={i} rec={rec} isLast={i === recs.length - 1} />
        ))}
      </div>
    </>
  );

  return (
    <div className="relative" style={CONTENT_BG}>
      {isLoading && <LoadingOverlay />}
      <div className="pt-3 pb-1">
        {blurred ? (
          <>
            <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none' }}>
              {content}
            </div>
            <ScanLockedOverlay />
          </>
        ) : (
          content
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value, delta, color }: { label: string; value: string; delta: string; color: string }) {
  return (
    <div className="flex flex-col gap-1 bg-white rounded-xl p-3 border border-zinc-100 shadow-sm">
      <span className="text-sm text-zinc-400">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-zinc-800">{value}</span>
        <span className="text-sm font-medium" style={{ color }}>{delta}</span>
      </div>
    </div>
  );
}

function ProgressBarRow({ area, score, color }: { area: string; score: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-base text-zinc-600">{area}</span>
      <div className="flex items-center gap-3">
        <div className="w-32 h-2 rounded-full bg-zinc-200 overflow-hidden">
          <div className="h-full rounded-full" style={{ background: color, width: score }} />
        </div>
        <span className="text-sm font-medium text-zinc-500 w-10 text-right">{score}</span>
      </div>
    </div>
  );
}

const BODY_SECTIONS = [
  { label: 'Leanness', val: '82%', color: '#e11d48', imgYPct: 0.15 },
  { label: 'Insertion', val: '74%', color: '#f59e0b', imgYPct: 0.38 },
  { label: 'Mass', val: '88%', color: '#10b981', imgYPct: 0.6 },
  { label: 'Width', val: '71%', color: '#3b82f6', imgYPct: 0.82 },
];

function BodyAnalysisContent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; color: string }[]>([]);

  const measure = useCallback(() => {
    requestAnimationFrame(() => {
      const container = containerRef.current;
      const image = imageRef.current;
      if (!container || !image) return;

      const cRect = container.getBoundingClientRect();
      const iRect = image.getBoundingClientRect();

      const newLines = BODY_SECTIONS.map((s, i) => {
        // Point on the image (centre area, at vertical percentage)
        const x1 = iRect.left - cRect.left + iRect.width * 0.55;
        const y1 = iRect.top - cRect.top + iRect.height * s.imgYPct;

        // Point at the sidebar dot
        const dotEl = dotRefs.current[i];
        let x2 = x1 + 30;
        let y2 = y1;
        if (dotEl) {
          const dRect = dotEl.getBoundingClientRect();
          x2 = dRect.left - cRect.left + dRect.width / 2;
          y2 = dRect.top - cRect.top + dRect.height / 2;
        }

        return { x1, y1, x2, y2, color: s.color };
      });

      setLines(newLines);
    });
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [measure]);

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden flex relative" style={CONTENT_BG}>
      {/* Connector lines */}
      {lines.length > 0 && (
        <svg className="absolute inset-0 z-10 pointer-events-none" style={{ width: '100%', height: '100%' }}>
          {lines.map((l, i) => (
            <g key={i}>
              <line
                x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
                stroke={l.color} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6"
              />
              <circle cx={l.x1} cy={l.y1} r="4" fill={l.color} opacity="0.8" />
            </g>
          ))}
        </svg>
      )}

      {/* Image placeholder */}
      <div className="flex-1 p-3 flex items-center justify-center">
        <div ref={imageRef} className="w-full h-full rounded-2xl bg-zinc-200 border border-zinc-200 flex items-center justify-center">
          <svg className="h-16 w-16 text-zinc-400" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-28 flex flex-col border-l border-zinc-200/50 relative z-20">
        <div className="flex-1 flex flex-col justify-around px-2 py-3">
          {BODY_SECTIONS.map((s, i) => (
            <div key={i} className="flex flex-col gap-0.5 px-1">
              <div className="flex items-center gap-1.5">
                <div
                  ref={(el) => { dotRefs.current[i] = el; }}
                  className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                  style={{ background: s.color }}
                />
                <span className="text-xs text-zinc-400">{s.label}</span>
              </div>
              <span className="text-lg font-bold text-zinc-700 pl-4">{s.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───── Main page component ───── */

export default function Home() {
  /* Drafts for goal inputs */
  const [draft, setDraft] = useState('');
  const [draft2, setDraft2] = useState('');

  /* Carousel: main recommendations (4 cards) */
  const mainCarousel = useCarousel(4);
  const [isCustomizing, setIsCustomizing] = useState(false);

  /* Hydration & avatar */
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /* Upload modal */
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /* Weekly scan images */
  const [weekImages, setWeekImages] = useState<(string | null)[]>(() => {
    const arr: (string | null)[] = Array(11).fill(null);
    arr[0] = '/images/hGF2wlpk_400x400.jpg';
    return arr;
  });
  const [selectedWeek, setSelectedWeek] = useState(0);

  /* Carousel: journal (2 cards) */
  const journalCarousel = useCarousel(2);
  const [journalCustomizing, setJournalCustomizing] = useState(false);

  /* Carousel: new card / Face Insights (toggle between square/rectangle) */
  const newCardCarousel = useCarouselToggle();
  const [newCardCustomizing, setNewCardCustomizing] = useState(false);

  /* Goals */
  const [sharedGoals, setSharedGoals] = useState<GoalItem[]>([]);
  const [goalLists2, setGoalLists2] = useState<GoalItem[][]>([[], [], [], [], []]);

  /* ─── Handlers ─── */

  function handleImageUpload(file: File) {
    const url = URL.createObjectURL(file);
    setIsAnalyzing(true);
    setTimeout(() => {
      setWeekImages((prev) => {
        const n = [...prev];
        for (let i = n.length - 1; i > 0; i--) n[i] = n[i - 1];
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

  /* Card 2 goal helpers (shared) */
  function addItem() {
    const label = draft.trim();
    if (!label || sharedGoals.length >= MAX_GOALS) return;
    setSharedGoals((prev) => [...prev, { id: Date.now(), label, checked: false }]);
    setDraft('');
  }
  function toggleItem(id: number) {
    setSharedGoals((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  }
  function deleteItem(id: number) {
    setSharedGoals((prev) => prev.filter((item) => item.id !== id));
  }

  /* Card 0 goal helpers (per-avatar) */
  function addItem2() {
    const label = draft2.trim();
    if (!label || goalLists2[selectedAvatar].length >= MAX_GOALS) return;
    setGoalLists2((prev) => {
      const n = prev.map((l) => [...l]);
      n[selectedAvatar] = [...n[selectedAvatar], { id: Date.now(), label, checked: false }];
      return n;
    });
    setDraft2('');
  }
  function toggleItem2(id: number) {
    setGoalLists2((prev) => {
      const n = prev.map((l) => [...l]);
      n[selectedAvatar] = n[selectedAvatar].map((item) => (item.id === id ? { ...item, checked: !item.checked } : item));
      return n;
    });
  }
  function deleteItem2(id: number) {
    setGoalLists2((prev) => {
      const n = prev.map((l) => [...l]);
      n[selectedAvatar] = n[selectedAvatar].filter((item) => item.id !== id);
      return n;
    });
  }

  /* ─── localStorage persistence ─── */

  useEffect(() => {
    try {
      const gl = localStorage.getItem('sharedGoals');
      if (gl) setSharedGoals(JSON.parse(gl));
      const gl2 = localStorage.getItem('goalLists2');
      if (gl2) setGoalLists2(JSON.parse(gl2));
      const ci = localStorage.getItem('cardIndex');
      if (ci) mainCarousel.setIndex(Number(ci));
      const sa = localStorage.getItem('selectedAvatar');
      if (sa !== null) setSelectedAvatar(Number(sa));
    } catch {}
    setIsHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    localStorage.setItem('cardIndex', String(mainCarousel.index));
  }, [isHydrated, mainCarousel.index]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('selectedAvatar', String(selectedAvatar));
  }, [isHydrated, selectedAvatar]);

  /* ─── Derived ─── */

  const recs = avatarProfiles[selectedAvatar].recs;
  const mainJiggle = isCustomizing && mainCarousel.phase === 'idle';

  /* ─── Render ─── */

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-zinc-100 p-8 pt-64">

      {/* ════════════════════════════════════════════════════
          QUICK OVERVIEW — top card with square/rect toggle
          ════════════════════════════════════════════════════ */}
      <div className="flex flex-col items-center gap-6 w-full">
        <div className="flex items-center gap-4 w-full justify-center">
          <CarouselArrow direction="left" visible={newCardCustomizing} onClick={() => newCardCarousel.navigate('left')} />

          <CardShell
            className="w-full"
            maxWidth={newCardCarousel.active ? '960px' : '480px'}
            borderRadius={newCardCarousel.active ? '1.5rem' : '2rem'}
            jiggle={newCardCustomizing && newCardCarousel.phase === 'idle'}
            slideClass={newCardCarousel.slideClass}
            disabled={newCardCustomizing}
            style={{ transition: 'max-width 0.4s cubic-bezier(0.25,0,0,1), border-radius 0.4s ease' }}
          >
            <CardHeader icon={icons.quickOverview} title="Quick Overview" actionLabel="Details" />

            <div
              className={newCardCarousel.active ? 'flex flex-col md:flex-row' : 'flex flex-col'}
              style={CONTENT_BG}
            >
              <div className="flex-1 px-6 py-5">
                <p className="text-base text-zinc-400 mb-4">Your latest scan summary at a glance</p>
                <div className={`grid gap-3 ${newCardCarousel.active ? 'grid-cols-4' : 'grid-cols-2'}`}>
                  {[
                    { label: 'Symmetry', value: '87%', delta: '+3%', color: '#10b981' },
                    { label: 'Skin Health', value: '72%', delta: '+5%', color: '#10b981' },
                    { label: 'Jawline', value: '68%', delta: '+2%', color: '#10b981' },
                    { label: 'Overall', value: '76%', delta: '+4%', color: '#10b981' },
                  ].map((stat, i) => (
                    <StatTile key={i} {...stat} />
                  ))}
                </div>
              </div>

              {newCardCarousel.active && (
                <>
                  <div className="hidden md:block w-px bg-zinc-200/50" />
                  <div className="md:hidden h-px bg-zinc-200/40 mx-6" />
                  <div className="w-full md:w-80 px-6 py-5 flex flex-col gap-3">
                    <h3 className="text-lg font-medium text-zinc-800">Recent Activity</h3>
                    {[
                      { text: 'Skin scan completed', time: '2h ago' },
                      { text: 'New recommendation unlocked', time: '1d ago' },
                      { text: 'Weekly progress updated', time: '3d ago' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                        <span className="text-base text-zinc-600">{item.text}</span>
                        <span className="text-sm text-zinc-400 flex-shrink-0 ml-3">{item.time}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <CardFooter label="View Full Report" />
          </CardShell>

          <CarouselArrow direction="right" visible={newCardCustomizing} onClick={() => newCardCarousel.navigate('right')} />
        </div>

        <DotsIndicator count={2} activeIndex={newCardCarousel.active ? 1 : 0} visible={newCardCustomizing} />
        <CustomizeButton active={newCardCustomizing} onClick={() => setNewCardCustomizing((v) => !v)} />
      </div>

      {/* ════════════════════════════════════════════════════
          RECOMMENDATIONS CAROUSEL — 4 cards
          ════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-4 w-full justify-center">
        <CarouselArrow direction="left" visible={isCustomizing} onClick={() => mainCarousel.navigate('left')} />

        {/* Card 0 — rectangle, recs + goals */}
        {mainCarousel.index === 0 && (
          <CardShell maxWidth="960px" className="w-full" jiggle={mainJiggle} slideClass={mainCarousel.slideClass} disabled={isCustomizing}>
            <CardHeader icon={icons.recommendations} title="Recommendations" actionLabel="View All" />
            <div className="flex flex-col md:flex-row relative" style={CONTENT_BG}>
              {isLoading && <LoadingOverlay />}
              <div className="flex-1 pt-3 pb-1">
                <div className="flex items-center gap-2 mb-2 px-6 relative z-[20]">
                  <AvatarSelector
                    options={AVATAR_COLORS}
                    selected={selectedAvatar}
                    isOpen={avatarDropdownOpen}
                    onToggle={() => setAvatarDropdownOpen((v) => !v)}
                    onSelect={handleAvatarSelect}
                  />
                  <p className="text-lg text-zinc-400">Personalized next steps based on your latest scans</p>
                </div>
                <div>
                  {recs.map((rec, i) => (
                    <RecommendationRow key={i} rec={rec} isLast={i === recs.length - 1} />
                  ))}
                </div>
              </div>

              <div className="hidden md:block w-px bg-zinc-200/50" />
              <div className="md:hidden h-px bg-zinc-200/40 mx-6" />

              <GoalList
                goals={goalLists2[selectedAvatar]}
                onToggle={toggleItem2}
                onDelete={deleteItem2}
                draft={draft2}
                onDraftChange={setDraft2}
                onAdd={addItem2}
                placeholder={avatarProfiles[selectedAvatar].goalPlaceholder}
                maxGoals={MAX_GOALS}
              />
            </div>
            <CardFooter label="View All" />
          </CardShell>
        )}

        {/* Card 1 — square, recs only */}
        {mainCarousel.index === 1 && (
          <CardShell maxWidth="480px" className="w-full" jiggle={mainJiggle} slideClass={mainCarousel.slideClass} disabled={isCustomizing}>
            <CardHeader icon={icons.recommendations} title="Recommendations" actionLabel="View All" />
            <RecommendationsList
              recs={recs}
              selectedAvatar={selectedAvatar}
              avatarDropdownOpen={avatarDropdownOpen}
              onAvatarToggle={() => setAvatarDropdownOpen((v) => !v)}
              onAvatarSelect={handleAvatarSelect}
              isLoading={isLoading}
              subtitle="Personalized next steps based on your latest scans"
            />
            <CardFooter label="View All" />
          </CardShell>
        )}

        {/* Card 2 — rectangle, blurred recs + goals */}
        {mainCarousel.index === 2 && (
          <CardShell maxWidth="960px" className="w-full" jiggle={mainJiggle} slideClass={mainCarousel.slideClass} disabled={isCustomizing}>
            <CardHeader icon={icons.recommendations} title="Recommendations" actionLabel="View All" />
            <div className="flex flex-col md:flex-row relative" style={CONTENT_BG}>
              {isLoading && <LoadingOverlay />}
              <div className="flex-1 pt-3 pb-1 relative">
                <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none' }}>
                  <p className="text-lg text-zinc-400 mb-2 px-6">Personalized next steps based on your latest scans</p>
                  <div>
                    {recs.map((rec, i) => (
                      <RecommendationRow key={i} rec={rec} isLast={i === recs.length - 1} />
                    ))}
                  </div>
                </div>
                <ScanLockedOverlay />
              </div>

              <div className="hidden md:block w-px bg-zinc-200/50" />
              <div className="md:hidden h-px bg-zinc-200/40 mx-6" />

              <GoalList
                goals={sharedGoals}
                onToggle={toggleItem}
                onDelete={deleteItem}
                draft={draft}
                onDraftChange={setDraft}
                onAdd={addItem}
                placeholder="New goal..."
                maxGoals={MAX_GOALS}
              />
            </div>
            <CardFooter label="View All" />
          </CardShell>
        )}

        {/* Card 3 — square, blurred recs only */}
        {mainCarousel.index === 3 && (
          <CardShell maxWidth="480px" className="w-full" jiggle={mainJiggle} slideClass={mainCarousel.slideClass} disabled={isCustomizing}>
            <CardHeader icon={icons.recommendations} title="Recommendations" actionLabel="View All" />
            <RecommendationsList
              recs={recs}
              selectedAvatar={selectedAvatar}
              avatarDropdownOpen={avatarDropdownOpen}
              onAvatarToggle={() => setAvatarDropdownOpen((v) => !v)}
              onAvatarSelect={handleAvatarSelect}
              isLoading={isLoading}
              blurred
              subtitle="Personalized next steps based on your latest scans"
            />
            <CardFooter label="View All" />
          </CardShell>
        )}

        <CarouselArrow direction="right" visible={isCustomizing} onClick={() => mainCarousel.navigate('right')} />
      </div>

      <DotsIndicator count={4} activeIndex={mainCarousel.index} visible={isCustomizing} />
      <CustomizeButton active={isCustomizing} onClick={() => setIsCustomizing((v) => !v)} />

      {/* ════════════════════════════════════════════════════
          FACE PROGRESS SECTION — below fold
          ════════════════════════════════════════════════════ */}
      <div style={{ marginTop: '80vh' }} className="w-full flex flex-col items-center gap-6">

        {/* Journal carousel */}
        <div className="flex items-center gap-4">
          <CarouselArrow direction="left" visible={journalCustomizing} onClick={() => journalCarousel.navigate('right')} />

          {/* Card 0 — empty upload prompt */}
          {journalCarousel.index === 0 && (
            <CardShell
              width="480px"
              height="480px"
              jiggle={journalCustomizing && journalCarousel.phase === 'idle'}
              slideClass={journalCarousel.slideClass}
              disabled={journalCustomizing}
            >
              <CardHeader icon={icons.faceProgress} title="Face Progress" actionLabel="View All" />
              <div className="flex-1 overflow-hidden relative" style={CONTENT_BG}>
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                  <p className="mb-4 text-lg text-zinc-500 font-medium text-center">
                    Track your facial improvements over time<br />with weekly scans
                  </p>
                  <button
                    onClick={() => setUploadModalOpen(true)}
                    className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer"
                  >
                    <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Upload Photo
                  </button>
                </div>
              </div>
              <div className="border-t border-zinc-200/30" />
              <CardFooter label="Upload New Image" onClick={() => setUploadModalOpen(true)} />
            </CardShell>
          )}

          {/* Card 1 — with image gallery */}
          {journalCarousel.index === 1 && (
            <CardShell
              width="480px"
              height="480px"
              jiggle={journalCustomizing && journalCarousel.phase === 'idle'}
              slideClass={journalCarousel.slideClass}
              disabled={journalCustomizing}
            >
              <CardHeader icon={icons.faceProgress} title="Face Progress" actionLabel="View All" />
              {weekImages.some((img) => img !== null) ? (
                <div className="flex-1 overflow-hidden flex" style={CONTENT_BG}>
                  <div className="flex-1 p-3 flex items-center justify-center">
                    <div className="aspect-square h-full max-w-full rounded-2xl overflow-hidden border border-zinc-200 shadow-sm bg-zinc-200 relative group/img">
                      {weekImages[selectedWeek] ? (
                        <>
                          <img src={weekImages[selectedWeek]!} alt="" className="w-full h-full object-cover" />
                          <button
                            onClick={() => {
                              setWeekImages((prev) => {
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
                  <div className="w-28 flex flex-col border-l border-zinc-200/50">
                    <div className="px-2 pt-3 pb-2 flex flex-col gap-1.5">
                      {[
                        { label: 'Skin', val: '+12%', color: 'text-zinc-600' },
                        { label: 'Eyes', val: '+5%', color: 'text-zinc-600' },
                        { label: 'Health', val: '+8%', color: 'text-zinc-600' },
                        { label: 'Overall', val: '+9%', color: 'text-emerald-500' },
                      ].map((s, i) => (
                        <div key={i} className="flex items-center justify-between px-1">
                          <span className="text-sm text-zinc-400">{s.label}</span>
                          <span
                            className={`text-sm font-bold ${s.color}`}
                            style={s.label === 'Overall' ? { textShadow: '0 0 8px rgba(16,185,129,0.6), 0 0 16px rgba(16,185,129,0.3)' } : {}}
                          >
                            {s.val}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="h-px bg-zinc-200/50 mx-2" />
                    <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-1.5 thin-scroll">
                      {['Latest', ...Array.from({ length: 10 }, (_, i) => `Week ${10 - i}`)].map((week, i) => (
                        <div
                          key={i}
                          onClick={() => setSelectedWeek(i)}
                          className={`relative aspect-square w-full rounded-lg overflow-hidden flex-shrink-0 cursor-pointer group ${selectedWeek === i ? 'border-2 border-zinc-500' : 'border border-zinc-200'}`}
                          style={{ background: '#e4e4e7' }}
                        >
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
                            <span
                              className="px-2 py-0.5 rounded-full font-semibold bg-zinc-600/70 border-2 border-zinc-400/50 group-hover:bg-zinc-700 group-hover:border-zinc-500 group-hover:shadow-sm transition-all duration-300 ease-in-out"
                              style={{ fontSize: '14px', color: '#ffffff' }}
                            >
                              {week}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-hidden relative" style={CONTENT_BG}>
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <p className="mb-4 text-lg text-zinc-500 font-medium text-center">
                      Track your facial improvements over time<br />with weekly scans
                    </p>
                    <button
                      onClick={() => setUploadModalOpen(true)}
                      className="flex items-center gap-2 bg-white/90 border border-zinc-200 rounded-xl px-5 py-3 text-base font-medium text-zinc-700 shadow-sm hover:bg-white hover:border-zinc-300 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer"
                    >
                      <svg className="h-5 w-5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Upload Photo
                    </button>
                  </div>
                </div>
              )}
              <div className="border-t border-zinc-200/30" />
              <CardFooter label="Upload New Image" onClick={() => setUploadModalOpen(true)} />
            </CardShell>
          )}

          <CarouselArrow direction="right" visible={journalCustomizing} onClick={() => journalCarousel.navigate('right')} />
        </div>

        <DotsIndicator count={2} activeIndex={journalCarousel.index} visible={journalCustomizing} />
        <CustomizeButton active={journalCustomizing} onClick={() => setJournalCustomizing((v) => !v)} />

        {/* ════════════════════════════════════════════════════
            FACE INSIGHTS — square/rect toggle card
            ════════════════════════════════════════════════════ */}
        <div className="flex flex-col items-center gap-6 mt-12">
          <div className="flex items-center gap-4">
            <CarouselArrow direction="left" visible={newCardCustomizing} onClick={() => newCardCarousel.navigate('left')} />

            <CardShell
              width={newCardCarousel.active ? '960px' : '480px'}
              height={newCardCarousel.active ? 'auto' : '480px'}
              jiggle={newCardCustomizing && newCardCarousel.phase === 'idle'}
              slideClass={newCardCarousel.slideClass}
              disabled={newCardCustomizing}
            >
              <CardHeader icon={icons.faceInsights} title="Face Insights" actionLabel="View All" />

              {newCardCarousel.active ? (
                <div className="flex flex-col" style={CONTENT_BG}>
                  <div className="flex items-center justify-around px-8 py-5 border-b border-zinc-200/50">
                    {[
                      { label: 'Symmetry', value: '87%', change: '+3%', color: '#8b5cf6' },
                      { label: 'Skin Health', value: '92%', change: '+5%', color: '#10b981' },
                      { label: 'Harmony', value: '78%', change: '+2%', color: '#f59e0b' },
                      { label: 'Overall', value: '85%', change: '+4%', color: '#3b82f6' },
                    ].map((stat, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <span className="text-sm text-zinc-400">{stat.label}</span>
                        <span className="text-3xl font-semibold" style={{ color: stat.color }}>{stat.value}</span>
                        <span className="text-sm font-medium text-emerald-500">{stat.change}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex">
                    <div className="flex-1 px-8 py-5">
                      <h3 className="text-lg font-medium text-zinc-700 mb-3">Strengths</h3>
                      <div className="flex flex-col gap-3">
                        {[
                          { area: 'Eye spacing', score: '94%' },
                          { area: 'Jawline definition', score: '91%' },
                          { area: 'Skin texture', score: '89%' },
                        ].map((item, i) => (
                          <ProgressBarRow key={i} area={item.area} score={item.score} color="#34d399" />
                        ))}
                      </div>
                    </div>
                    <div className="w-px bg-zinc-200/50" />
                    <div className="flex-1 px-8 py-5">
                      <h3 className="text-lg font-medium text-zinc-700 mb-3">Areas to Improve</h3>
                      <div className="flex flex-col gap-3">
                        {[
                          { area: 'Under-eye circles', score: '62%' },
                          { area: 'Brow symmetry', score: '71%' },
                          { area: 'Skin hydration', score: '68%' },
                        ].map((item, i) => (
                          <ProgressBarRow key={i} area={item.area} score={item.score} color="#fbbf24" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-hidden flex flex-col px-6 py-5 gap-4" style={CONTENT_BG}>
                  <div className="flex items-center justify-center py-2">
                    <div className="relative flex items-center justify-center" style={{ width: '120px', height: '120px' }}>
                      <svg viewBox="0 0 120 120" className="absolute inset-0">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="#e4e4e7" strokeWidth="8" />
                        <circle
                          cx="60" cy="60" r="52" fill="none" stroke="#8b5cf6" strokeWidth="8"
                          strokeDasharray={`${0.85 * 2 * Math.PI * 52} ${2 * Math.PI * 52}`}
                          strokeLinecap="round"
                          transform="rotate(-90 60 60)"
                        />
                      </svg>
                      <div className="flex flex-col items-center">
                        <span className="text-3xl font-bold text-zinc-800">85%</span>
                        <span className="text-xs text-zinc-400">Overall</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    {[
                      { label: 'Symmetry', value: '87%', color: '#8b5cf6' },
                      { label: 'Skin Health', value: '92%', color: '#10b981' },
                      { label: 'Harmony', value: '78%', color: '#f59e0b' },
                      { label: 'Clarity', value: '83%', color: '#3b82f6' },
                    ].map((stat, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-3 w-3 rounded-full" style={{ background: stat.color }} />
                          <span className="text-base text-zinc-600">{stat.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-28 h-2 rounded-full bg-zinc-200 overflow-hidden">
                            <div className="h-full rounded-full" style={{ background: stat.color, width: stat.value }} />
                          </div>
                          <span className="text-sm font-medium text-zinc-500 w-10 text-right">{stat.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <CardFooter label="View Details" />
            </CardShell>

            <CarouselArrow direction="right" visible={newCardCustomizing} onClick={() => newCardCarousel.navigate('right')} />
          </div>

          <DotsIndicator count={2} activeIndex={newCardCarousel.active ? 1 : 0} visible={newCardCustomizing} />
          <CustomizeButton active={newCardCustomizing} onClick={() => setNewCardCustomizing((v) => !v)} />
        </div>

        {/* ════════════════════════════════════════════════════
            WEEKLY PROGRESS — static card
            ════════════════════════════════════════════════════ */}
        <div className="flex flex-col items-center gap-6 mt-12">
          <CardShell width="480px" height="480px">
            <CardHeader icon={icons.weeklyProgress} title="Weekly Progress" actionLabel="This Week" />

            <div className="flex-1 overflow-hidden flex flex-col px-6 py-5 gap-5" style={CONTENT_BG}>
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-sm text-zinc-400">Mar 31 – Apr 5</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-4xl font-bold text-zinc-800">82%</span>
                    <span className="text-sm font-medium text-emerald-500">+4% vs last week</span>
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-between gap-2 px-2" style={{ height: '90px' }}>
                {[
                  { day: 'Mon', score: 85, completed: true },
                  { day: 'Tue', score: 82, completed: true },
                  { day: 'Wed', score: 88, completed: true },
                  { day: 'Thu', score: 79, completed: true },
                  { day: 'Fri', score: 84, completed: true },
                  { day: 'Sat', score: 0, completed: false },
                  { day: 'Sun', score: 0, completed: false },
                ].map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 flex-1">
                    <div
                      className="w-full rounded-t-lg"
                      style={{
                        height: `${d.completed ? Math.max(d.score * 0.7, 8) : 8}px`,
                        background: d.completed ? '#0891b2' : '#e4e4e7',
                        transition: 'height 0.3s ease',
                      }}
                    />
                    <span className="text-xs text-zinc-400">{d.day}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Scans Done', value: '5', delta: '+2', color: '#0891b2' },
                  { label: 'Avg Score', value: '83%', delta: '+4%', color: '#10b981' },
                  { label: 'Streak', value: '5 days', delta: '+3', color: '#f59e0b' },
                  { label: 'Goals Met', value: '3/4', delta: '+1', color: '#8b5cf6' },
                ].map((stat, i) => (
                  <StatTile key={i} {...stat} />
                ))}
              </div>
            </div>

            <CardFooter label="View Full History" />
          </CardShell>
        </div>

        {/* ════════════════════════════════════════════════════
            BODY ANALYSIS — static square card
            ════════════════════════════════════════════════════ */}
        <div className="flex flex-col items-center gap-6 mt-12">
          <CardShell width="480px" height="480px">
            <CardHeader icon={icons.bodyAnalysis} title="Body Analysis" actionLabel="Latest Scan" />

            <BodyAnalysisContent />

            <CardFooter label="View Full Report" />
          </CardShell>
        </div>

      </div>{/* end marginTop: 80vh wrapper */}
      <div style={{ height: '60vh' }} />

      {/* Upload modal */}
      {uploadModalOpen && (
        <UploadModal
          isDragging={isDragging}
          isAnalyzing={isAnalyzing}
          onClose={() => { setUploadModalOpen(false); setIsDragging(false); }}
          onDragStateChange={setIsDragging}
          onUpload={handleImageUpload}
        />
      )}
    </div>
  );
}
