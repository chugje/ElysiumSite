import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CelestialStarfield, OrbitRing, TabComet } from './components/CelestialEffects';
import { CharactersView } from './components/CharactersView';
import { ChroniclesView } from './components/ChroniclesView';
import { ChapterEntryModal } from './components/ChapterEntryModal';
import { CodeModal } from './components/CodeModal';
import { ConfirmClearModal } from './components/ConfirmClearModal';
import {
  ContinentCrest,
  GoldIcon,
  OrbitalProgressStars,
} from './components/EngravingArt';
import {
  canUseViewTransitions,
  prefersReducedMotion,
  resolveOrigin,
  revealRadius,
  runCelestialTransition,
} from './lib/celestialTransition';
import { useSlidingIndicator } from './lib/useSlidingIndicator';
import { Access, AccessContext, chapterState, normalizeOpened, objectParticle, chaptersOpenedByClearing } from './lib/access';
import { HomeView } from './components/HomeView';
import { WorldviewSubTab, WorldviewView } from './components/WorldviewView';
import {
  CHAPTER_COLORS,
  CHAPTER_COUNT,
  ChapterData,
  ChapterId,
  INITIAL_CHAPTERS,
} from './data/elysiumData';

type MainSection = 'home' | 'worldview' | 'characters' | 'chronicles';

// 탭 전환 방향(앞/뒤)을 정하는 구역 순서
const SECTION_ORDER: MainSection[] = ['home', 'worldview', 'characters', 'chronicles'];
const SECTION_LABELS: Record<MainSection, string> = {
  home: '표지',
  worldview: '세계관',
  characters: '캐릭터',
  chronicles: '연대기',
};

type RingState = { id: number; x: number; y: number; r: number; color: string };

const STORAGE_KEY = 'elysium_celestial_atlas_v4';
const LEGACY_STORAGE_KEY = 'elysium_celestial_atlas_v3';

/** 저장된 장 목록에서 획득한 결말 코드만 뽑아 최신 장 데이터 위에 다시 표시한다 */
function restoreProgress(saved: unknown): ChapterData[] {
  if (!Array.isArray(saved)) return INITIAL_CHAPTERS;
  const unlocked = new Map<string, string | undefined>();
  for (const ch of saved) {
    const endings = (ch as { endings?: unknown })?.endings;
    if (!Array.isArray(endings)) continue;
    for (const e of endings) {
      const ending = e as { code?: unknown; unlocked?: unknown; dateUnlocked?: unknown };
      if (ending?.unlocked === true && typeof ending.code === 'string') {
        unlocked.set(
          ending.code,
          typeof ending.dateUnlocked === 'string' ? ending.dateUnlocked : undefined
        );
      }
    }
  }
  if (unlocked.size === 0) return INITIAL_CHAPTERS;
  return INITIAL_CHAPTERS.map((ch) => {
    const endings = ch.endings.map((e) =>
      unlocked.has(e.code) ? { ...e, unlocked: true, dateUnlocked: unlocked.get(e.code) } : e
    );
    return endings.some((e) => e.unlocked) ? { ...ch, endings, chronicleStatus: '해제됨' } : ch;
  });
}
const FOCUS_STORAGE_KEY = 'elysium_focus_chapter';
/** 예전 판의 '도달 장' (제1장부터 이 장까지 모두 열린 것으로 옮겨 온다) */
const REACHED_STORAGE_KEY = 'elysium_reached_chapter';
/** 펼친 장 목록 (JSON 배열). 제1장부터 차례로 오지 않아도 된다 */
const OPENED_STORAGE_KEY = 'elysium_opened_chapters';

function parseValidChapterNum(val: string | null): number | null {
  if (!val) return null;
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= CHAPTER_COUNT) {
    return num;
  }
  return null;
}

const union = (a: number[], b: number[]) =>
  Array.from(new Set([...a, ...b])).sort((x, y) => x - y);

/**
 * 처음부터 누구나 펼쳐 볼 수 있는 장: 제작이 시작된 장(제1장·제2장)은 한 링크에서 모두 열어 둔다.
 * 줄거리 · 의문 · 숨은 기록 · 인물의 이면 같은 핵심 설정만 그 장의 엔딩 코드로 연다.
 */
const ALWAYS_OPEN: number[] = INITIAL_CHAPTERS.filter((c) => c.productionStatus !== '준비 중').map((c) => c.num);

function saveChapterState(focus: number, opened: number[]) {
  try {
    localStorage.setItem(FOCUS_STORAGE_KEY, String(focus));
    localStorage.setItem(OPENED_STORAGE_KEY, JSON.stringify(opened));
    // 예전 판과의 호환용: 가장 멀리 펼친 장
    localStorage.setItem(REACHED_STORAGE_KEY, String(Math.max(...opened)));
  } catch {
    // ignore storage errors
  }
}

/**
 * 첫 화면에서 어느 장을 보여 주고 어느 장까지 펼쳐 둘지 정한다.
 * 1) 주소에 ?from=N 이 있으면 N장 입장 링크다. N장만 펼치고 중심 장으로 삼는다.
 *    앞선 장은 펼치지 않는다 (제2장 입장 링크로 온 사람에게 제1장 정보를 보이지 않기 위해).
 * 2) 없으면 저장된 값을 쓰고, 저장된 값도 없으면 제1장으로 시작한다.
 */
function resolveInitialChaptersFromUrlAndStorage(): { focus: number; opened: number[] } {
  let savedFocus: number | null = null;
  let savedOpened: number[] | null = null;
  try {
    savedFocus = parseValidChapterNum(localStorage.getItem(FOCUS_STORAGE_KEY));
    const rawOpened = localStorage.getItem(OPENED_STORAGE_KEY);
    savedOpened = rawOpened ? normalizeOpened(JSON.parse(rawOpened), CHAPTER_COUNT) : null;
    if (!savedOpened) {
      // 예전 판에서 옮겨 오기: 도달 장 N 이면 제1장~N장이 열려 있던 것
      const savedReached = parseValidChapterNum(localStorage.getItem(REACHED_STORAGE_KEY));
      if (savedReached) savedOpened = Array.from({ length: savedReached }, (_, i) => i + 1);
    }
  } catch {
    // ignore storage errors
  }

  const params = new URLSearchParams(window.location.search);
  // 주소의 ?from=N, 또는 단독 HTML 판이 미리 정해 둔 입장 장 (미리보기처럼 주소를 바꿀 수 없는 곳에서도 쓰인다)
  const presetEntry = (window as unknown as { ELYSIUM_ENTRY_CHAPTER?: number }).ELYSIUM_ENTRY_CHAPTER;
  const fromParam =
    parseValidChapterNum(params.get('from')) ?? parseValidChapterNum(presetEntry != null ? String(presetEntry) : null);

  if (fromParam !== null) {
    const opened = union(union(savedOpened ?? [], ALWAYS_OPEN), [fromParam]);
    saveChapterState(fromParam, opened);
    if (params.get('from')) {
      try {
        // 입장 링크의 파라미터는 주소창에서 지운다
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // ignore
      }
    }
    return { focus: fromParam, opened };
  }

  const opened = union(savedOpened ?? [], ALWAYS_OPEN);
  const focus = savedFocus !== null && opened.includes(savedFocus) ? savedFocus : opened[0];
  saveChapterState(focus, opened);
  return { focus, opened };
}

export default function App() {
  const [activeSection, setActiveSection] = useState<MainSection>('home');
  const [worldviewSubTab, setWorldviewSubTab] = useState<WorldviewSubTab>('지도');

  const [initialChapterState] = useState(resolveInitialChaptersFromUrlAndStorage);
  const [focusChapter, setFocusChapter] = useState<number>(initialChapterState.focus);
  // 펼친 장 목록. reachedChapter 는 그중 가장 먼 장 (세계의 비밀이 드러나는 깊이)
  const [openedChapters, setOpenedChapters] = useState<number[]>(initialChapterState.opened);
  const reachedChapter = Math.max(...openedChapters);
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);
  // 앞선 장 펼치기 확인 창 (null 이면 닫힘)
  const [entryTarget, setEntryTarget] = useState<number | null>(null);

  // ---------- 천구 전환 연출 상태 ----------
  // View Transitions 를 쓸 수 있으면 화면 전환은 원형 열림으로, 아니면 기존 CSS 진입 애니메이션으로
  const [supportsViewTransitions] = useState<boolean>(canUseViewTransitions);
  const folioRef = useRef<HTMLDivElement>(null);
  const [skyTurn, setSkyTurn] = useState<number>(0);
  const [ring, setRing] = useState<RingState | null>(null);

  useEffect(() => {
    if (!ring) return;
    const id = window.setTimeout(() => {
      setRing((prev) => (prev && prev.id === ring.id ? null : prev));
    }, 900);
    return () => window.clearTimeout(id);
  }, [ring]);

  const makeRing = (color: string): RingState | null => {
    if (prefersReducedMotion()) return null;
    const origin = resolveOrigin();
    return { id: Date.now(), x: origin.x, y: origin.y, r: revealRadius(origin), color };
  };

  // 카드 위 별빛 조명(.star-spotlight): 마우스 위치를 CSS 변수로 넘긴다
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => {
      last = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!last) return;
        const target = (last.target as Element | null)?.closest?.('.star-spotlight') as
          | HTMLElement
          | null;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--mx', `${last.clientX - rect.left}px`);
        target.style.setProperty('--my', `${last.clientY - rect.top}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 왼쪽 세로 레일의 스크롤 진행 막대 (리렌더 없이 CSS 변수만 갱신)
  const railRef = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      railRef.current?.style.setProperty('--scroll', progress.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [activeSection, focusChapter]);

  // 중심 장을 바꾸고 브라우저 저장소에 보관하는 헬퍼 (규칙 3)
  // 장이 바뀌면 그 장의 색 고리가 퍼지며 화면이 원형으로 열린다
  const updateAndSaveFocusChapter = (nextFocus: number) => {
    const clamped = Math.min(CHAPTER_COUNT, Math.max(1, nextFocus));
    // 펼치지 않은 장으로는 옮기지 않는다
    if (!openedChapters.includes(clamped)) return;
    saveChapterState(clamped, openedChapters);
    if (clamped === focusChapter) return;
    const dir: 1 | -1 = clamped > focusChapter ? 1 : -1;
    const nextColor = chapters.find((c) => c.num === clamped)?.colorHex ?? 'var(--astro-gold)';
    setSkyTurn((t) => t + dir * 2);
    runCelestialTransition(
      () => {
        setFocusChapter(clamped);
        setRing(makeRing(nextColor));
      },
      { kind: 'chapter', dir, target: () => folioRef.current }
    );
  };

  // 메인 구역 전환: 누른 지점에서 천구 고리가 퍼지며 새 화면이 열리고, 하늘이 그 방향으로 조금 돈다
  const handleNavigateSection = (nextSection: MainSection) => {
    if (nextSection === activeSection) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const dir: 1 | -1 =
      SECTION_ORDER.indexOf(nextSection) >= SECTION_ORDER.indexOf(activeSection) ? 1 : -1;
    setSkyTurn((t) => t + dir);
    const used = runCelestialTransition(
      () => {
        setActiveSection(nextSection);
        setRing(makeRing(focusCh.colorHex));
        if (supportsViewTransitions) window.scrollTo(0, 0);
      },
      { kind: 'main', dir, target: () => folioRef.current }
    );
    if (!used) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 브라우저 뒤로가기/앞으로가기(popstate) 시에도 ?from=N 반영
  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveInitialChaptersFromUrlAndStorage();
      setFocusChapter(resolved.focus);
      setOpenedChapters(resolved.opened);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // 저장해 두는 것은 '진행 기록'(획득한 결말 코드)뿐이다. 장 제목·소개 같은 내용은 언제나 최신 데이터를 쓴다.
  // (예전 판의 저장값도 결말 코드로 맞춰 옮겨 오므로, 장 구성이 바뀌어도 획득 기록이 이어진다)
  const [chapters, setChapters] = useState<ChapterData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) return restoreProgress(JSON.parse(saved));
    } catch {
      // ignore
    }
    return INITIAL_CHAPTERS;
  });

  // 엔딩 코드를 넣은 장(결말을 본 장)과 그다음 장은 언제나 펼쳐 둔다
  const clearedChapters = chapters.filter((c) => c.endings.some((e) => e.unlocked)).map((c) => c.num);
  useEffect(() => {
    if (clearedChapters.length === 0) return;
    const shouldOpen = clearedChapters.flatMap((n) => chaptersOpenedByClearing(n, INITIAL_CHAPTERS));
    if (shouldOpen.every((n) => openedChapters.includes(n))) return;
    const next = union(openedChapters, shouldOpen);
    setOpenedChapters(next);
    saveChapterState(focusChapter, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters]);

  const access: Access = React.useMemo(
    () => ({ opened: openedChapters, cleared: clearedChapters, depth: reachedChapter }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [openedChapters.join(','), clearedChapters.join(','), reachedChapter]
  );

  // 앞선 장 펼치기: 확인 창에서 승인하면 그 장을 펼치고 그 장으로 옮겨 간다
  const requestEnterChapter = (chNum: number) => {
    if (openedChapters.includes(chNum)) {
      updateAndSaveFocusChapter(chNum);
      return;
    }
    setSwitcherOpen(false);
    setEntryTarget(chNum);
  };
  const confirmEnterChapter = () => {
    if (entryTarget === null) return;
    const chNum = entryTarget;
    setEntryTarget(null);
    const next = union(openedChapters, [chNum]);
    setOpenedChapters(next);
    saveChapterState(chNum, next);
    const ch = chapters.find((c) => c.num === chNum);
    const dir: 1 | -1 = chNum > focusChapter ? 1 : -1;
    setSkyTurn((t) => t + dir * 2);
    runCelestialTransition(
      () => {
        setFocusChapter(chNum);
        setRing(makeRing(ch?.colorHex ?? 'var(--astro-gold)'));
      },
      { kind: 'chapter', dir, target: () => folioRef.current }
    );
    if (ch) showToast(`${ch.labelKo} 「${ch.title}」${objectParticle(ch.title)} 펼쳤습니다.`);
    // 펼친 장의 표지부터 보이도록 맨 위로
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };
  const cancelEnterChapter = useCallback(() => setEntryTarget(null), []);

  const [codeModalOpen, setCodeModalOpen] = useState<boolean>(false);
  // '기록 지우기'는 확인 창에서 한 번 더 승인해야 실행된다
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chapters));
    } catch {
      // ignore
    }
  }, [chapters]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const handleApplyCodeSuccess = (
    _type: 'chapter_unlocked' | 'ending_added',
    chapterId: ChapterId,
    code: string
  ) => {
    const chNum = CHAPTER_COLORS[chapterId].num;
    // 4) 엔딩 코드가 받아들여지면 그 장을 끝낸 것이므로, 그 장과 다음 장을 펼치고 저장한다.
    //    (제2장으로 들어와 제1장을 따로 마친 사람이 제1장 코드를 넣어도 제1장이 함께 펼쳐진다)
    const nextOpened = union(openedChapters, chaptersOpenedByClearing(chNum, INITIAL_CHAPTERS));
    setOpenedChapters(nextOpened);
    setFocusChapter(chNum);
    saveChapterState(chNum, nextOpened);
    setChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          chronicleStatus: '해제됨',
          endings: ch.endings.map((e) =>
            e.code === code ? { ...e, unlocked: true, dateUnlocked: '1624. 11. 24 기록' } : e
          ),
        };
      })
    );
    // 맞았는지는 코드 입력 창이 직접 보여 주므로, 창을 가리는 알림은 띄우지 않는다
  };

  const closeConfirmClear = useCallback(() => setConfirmClearOpen(false), []);

  const handleClearRecords = () => {
    setConfirmClearOpen(false);
    setChapters(INITIAL_CHAPTERS);
    setFocusChapter(1);
    setOpenedChapters(ALWAYS_OPEN);
    setSwitcherOpen(false);
    // 5) 푸터의 '기록 지우기'를 누르면 중심 장·펼친 장과 엔딩 기록을 모두 지운다.
    try {
      localStorage.removeItem(FOCUS_STORAGE_KEY);
      localStorage.removeItem(REACHED_STORAGE_KEY);
      localStorage.removeItem(OPENED_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore
    }
    showToast('모든 기록을 지웠습니다.');
  };

  const focusCh = chapters.find((c) => c.num === focusChapter) || chapters[0];
  // 장 전환기에 올릴 장: 펼친 장 + 지금 펼칠 수 있는 앞선 장
  const switcherChapters = chapters.filter((c) => chapterState(access, c.num) !== 'locked');

  // 상단 메뉴·모바일 탭바의 금빛 표시줄 위치
  const headerNav = useSlidingIndicator<HTMLElement>(
    activeSection === 'home' ? null : activeSection
  );
  const mobileNav = useSlidingIndicator<HTMLElement>(activeSection);

  return (
    <AccessContext.Provider value={access}>
    <div
      className="min-h-screen flex flex-col relative"
      style={{ color: 'var(--text-starlight)' }}
      onClick={() => switcherOpen && setSwitcherOpen(false)}
    >
      {/* 살아 있는 천구: 가장자리 별, 몇 개만 반짝임, 가끔 유성, 시차. 화면 전환 때마다 하늘이 조금 돈다 */}
      <CelestialStarfield turn={skyTurn} />

      {/* =========================================================
          공통 상단 바 72px (적응형 UI):
          - 왼쪽: 로고(대륙 문장 + '엘리시움 연대기') + 로고 옆 장 전환기
          - 가운데 메뉴(md 이상): '세계관 · 캐릭터 · 연대기' (현재 메뉴는 금빛 밑줄)
          - 오른쪽(md 이상): 얇은 궤도 호 위의 아홉 별 진척 인장(Ⅰ~Ⅷ, 終) + '엔딩 코드 입력' 버튼
         ========================================================= */}
      <header
        className="site-header sticky top-0 z-30 min-h-[56px] md:min-h-[72px] border-b px-4 sm:px-6 lg:px-0 py-1.5 md:py-2 flex items-center"
      >
        <div className="max-w-[1440px] mx-auto w-full lg:pl-16 lg:pr-8 flex flex-wrap items-center justify-between gap-3">
          {/* 왼쪽: 로고 + 장 전환기 */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={() => handleNavigateSection('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <ContinentCrest size={30} className="md:hidden" />
              <ContinentCrest size={34} className="hidden md:block" />
              <div>
                <span className="hidden sm:block text-[15px] leading-none lucent-script lucent-gradient-text pb-0.5">
                  Elysium
                </span>
                <span
                  className="text-base sm:text-lg font-extrabold tracking-tight block leading-tight group-hover:text-[var(--astro-gold)] transition-colors"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  엘리시움 연대기
                </span>
              </div>
            </button>

            <span className="hidden sm:block h-6 w-px bg-[var(--rule-outer)] select-none" aria-hidden="true" />

            {/* 로고 옆 장 전환기 (고를 장이 하나뿐이면 장 이름만, 둘 이상이면 드롭다운) */}
            {switcherChapters.length <= 1 ? (
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs sm:text-sm"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                <span style={{ color: focusCh.colorHex }}>✦</span>
                <span className="font-semibold text-[var(--text-starlight)]">
                  {focusCh.labelKo}
                  <span className="hidden sm:inline md:hidden xl:inline"> · {focusCh.title}</span>
                </span>
              </div>
            ) : (
              <div
                className="relative"
                style={{ fontFamily: 'var(--font-ui)' }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(!switcherOpen)}
                  aria-expanded={switcherOpen}
                  aria-label={`장 바꾸기 (지금: ${focusCh.labelKo} ${focusCh.title})`}
                  className="inline-flex items-center gap-1.5 min-h-[40px] md:min-h-0 px-3.5 md:px-3 py-1.5 text-[13px] sm:text-sm single-rule bg-[var(--bg-box)] hover:border-[var(--astro-gold)] cursor-pointer"
                >
                  <span style={{ color: focusCh.colorHex }}>✦</span>
                  <span className="font-bold text-[var(--text-starlight)]">
                    {focusCh.labelKo}
                    {/* 태블릿 폭(md~lg)에서는 장 이름을 줄여 상단 바를 한 줄로 유지 */}
                    <span className="hidden sm:inline md:hidden xl:inline"> · {focusCh.title}</span>
                  </span>
                  <span className="text-[var(--astro-gold)] ml-0.5">▾</span>
                </button>

                {switcherOpen && (
                  <div className="absolute right-0 md:right-auto md:left-0 top-full mt-1.5 w-[min(18rem,calc(100vw-32px))] md:w-64 double-rule-gold bg-[var(--bg-modal)] py-1 z-50 animate-unfurl">
                    {switcherChapters.map((ch) => {
                      const active = ch.num === focusChapter;
                      const enterable = chapterState(access, ch.num) === 'enterable';
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => {
                            if (enterable) requestEnterChapter(ch.num);
                            else updateAndSaveFocusChapter(ch.num);
                            setSwitcherOpen(false);
                          }}
                          className={`w-full px-3.5 md:px-3 py-3 md:py-2 text-left text-sm md:text-xs flex items-center justify-between cursor-pointer hover:bg-[var(--bg-box)] ${
                            active ? 'font-bold bg-[var(--bg-box)]' : ''
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span style={{ color: ch.colorHex }}>✦</span>
                            <span
                              style={{
                                color: active
                                  ? ch.colorHex
                                  : enterable
                                    ? 'var(--text-dim)'
                                    : 'var(--text-starlight)',
                              }}
                            >
                              {ch.labelKo} · {ch.title}
                            </span>
                          </span>
                          {active && (
                            <span className="text-[10px] text-[var(--astro-gold)]">중심</span>
                          )}
                          {enterable && (
                            <span className="text-[11px] md:text-[10px] text-[var(--silver-blue)]">펼치기</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 가운데 메뉴: '세계관 · 캐릭터 · 연대기' (데스크톱·태블릿 표시, 현재 메뉴 금빛 밑줄) */}
          <nav
            ref={headerNav.containerRef}
            aria-label="주요 구역 메뉴"
            className="hidden md:flex items-center gap-4 lg:gap-5 relative"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {[
              { id: 'worldview', label: '세계관' },
              { id: 'characters', label: '캐릭터' },
              { id: 'chronicles', label: '연대기' },
            ].map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <span className="h-5 w-px bg-[var(--rule-inner)] select-none" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    data-tab-key={item.id}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigateSection(item.id as MainSection)}
                    className={`group/nav pt-1.5 pb-2.5 px-1 flex flex-col items-center gap-1 cursor-pointer transition-colors duration-300 ${
                      isActive ? '' : 'hover:text-[var(--astro-gold)]'
                    }`}
                    style={{
                      color: isActive ? '#ffffff' : 'var(--text-starlight)',
                    }}
                  >
                    <span
                      className={`text-[16px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}
                      style={{
                        textShadow: isActive ? '0 0 16px rgba(163, 200, 216, 0.55)' : undefined,
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                </React.Fragment>
              );
            })}
            {/* 현재 메뉴 아래를 굴러가는 금빛 별 표시줄 */}
            <TabComet box={headerNav.box} />
          </nav>

          {/* 오른쪽: 얇은 궤도 호 위의 아홉 별 진척 인장(Ⅰ~Ⅷ, 終) + '엔딩 코드 입력' 버튼 */}
          <div className="hidden md:flex items-center gap-3">
            <div className="hidden 2xl:block">
              <OrbitalProgressStars
                chapters={chapters}
                focusChapter={focusChapter}
                onSelectChapter={(chNum) => requestEnterChapter(chNum)}
              />
            </div>

            <button
              type="button"
              onClick={() => setCodeModalOpen(true)}
              className="gold-sheen gold-sheen--idle inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--astro-gold)',
                color: 'var(--gold-btn-text)',
                fontFamily: 'var(--font-ui)',
              }}
            >
              <GoldIcon name="seal" size={16} color="var(--gold-btn-text)" />
              <span>
                <span className="hidden lg:inline">엔딩 </span>코드 입력
              </span>
            </button>
          </div>
        </div>

        {/* 화면/장 전환 시 상단 괘선을 따라 흐르는 별빛 자오선 스윕 효과 */}
        <div
          key={`sweep-${activeSection}-${focusChapter}`}
          className="absolute bottom-0 left-0 right-0 h-[2px] pointer-events-none animate-meridian-sweep"
          style={{ backgroundColor: focusCh.colorHex }}
        />
      </header>

      {/* 작은 화면에서도 궤도 호 위의 아홉 별 진척 인장을 볼 수 있는 적응형 보조 바 */}
      <div className="lucent-subbar relative z-10 hidden md:flex 2xl:hidden px-4 py-1.5 items-center justify-center">
        <OrbitalProgressStars
          chapters={chapters}
          focusChapter={focusChapter}
          onSelectChapter={(chNum) => requestEnterChapter(chNum)}
          compact={true}
        />
      </div>

      {/* 본문 영역 (화면 비율에 맞춰 유동적으로 조정되는 max-w-[1440px] 컨테이너) */}
      {/* 왼쪽 세로 레일 (lg 이상): 지금 보는 장·구역과 스크롤 진행 */}
      <aside
        ref={railRef}
        aria-hidden="true"
        className="side-rail"
        style={{ '--rail-color': focusCh.colorHex } as React.CSSProperties}
      >
        <span className="side-rail-label">
          <strong>{focusCh.roman}</strong>
          {'  '}
          {SECTION_LABELS[activeSection]}
        </span>
        <span className="side-rail-track" />
        <span className="side-rail-script">Elysium</span>
      </aside>

      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:pl-16 lg:pr-8 pt-5 pb-6 sm:py-8">
        <div
          ref={folioRef}
          key={`folio-${activeSection}-${focusChapter}`}
          className={`celestial-folio ${supportsViewTransitions ? '' : 'animate-folio-enter'}`}
        >
          {activeSection === 'home' && (
            <HomeView
              chapters={chapters}
              focusChapter={focusChapter}
              reachedChapter={reachedChapter}
              onChangeFocusChapter={(chNum) => updateAndSaveFocusChapter(chNum)}
              onEnterChapter={requestEnterChapter}
              onNavigateToSection={(sec) => handleNavigateSection(sec)}
              onOpenCodeModal={() => setCodeModalOpen(true)}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'worldview' && (
            <WorldviewView
              chapters={chapters}
              focusChapter={focusChapter}
              reachedChapter={reachedChapter}
              initialSubTab={worldviewSubTab}
              onEnterChapter={requestEnterChapter}
              onOpenCodeModal={() => setCodeModalOpen(true)}
              onNavigateToChronicle={() => handleNavigateSection('chronicles')}
            />
          )}

          {activeSection === 'characters' && (
            <CharactersView
              chapters={chapters}
              focusChapter={focusChapter}
              reachedChapter={reachedChapter}
              onEnterChapter={requestEnterChapter}
              onOpenCodeModal={() => setCodeModalOpen(true)}
            />
          )}

          {activeSection === 'chronicles' && (
            <ChroniclesView
              chapters={chapters}
              focusChapter={focusChapter}
              reachedChapter={reachedChapter}
              onChangeFocusChapter={(chNum) => updateAndSaveFocusChapter(chNum)}
              onEnterChapter={requestEnterChapter}
              onOpenCodeModal={() => setCodeModalOpen(true)}
              onNavigateToWorldviewTab={(tab) => {
                setWorldviewSubTab(tab);
                handleNavigateSection('worldview');
              }}
              onNavigateToCharacters={() => handleNavigateSection('characters')}
            />
          )}
        </div>
      </main>

      {/* =========================================================
          공통 푸터 (심연 배경 #080B1E):
          제작자, AI 생성 이미지 고지,
          '진척은 이 브라우저에만 저장됩니다' 안내, '기록 지우기'
         ========================================================= */}
      <footer
        className="site-footer relative z-10 border-t border-[var(--rule-outer)] px-4 sm:px-6 lg:px-0 pt-7 md:py-8 md:pb-10"
        style={{
          backgroundColor: 'var(--bg-abyss)',
          fontFamily: 'var(--font-ui)',
        }}
      >
        <div className="max-w-[1440px] mx-auto lg:pl-16 lg:pr-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[var(--text-dim)]">
            <div className="space-y-1">
              <p className="text-[var(--text-starlight)] font-medium">
                제작: 엘리시움 연대기 천문 편찬실 · AI 생성 이미지 고지: 본 사이트의 원화 및 천구 동판화는 AI 생성 이미지를 가공하여 제작되었습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="press px-4 md:px-3.5 min-h-[44px] md:min-h-0 py-2 text-[13px] md:text-xs font-semibold single-rule cursor-pointer self-start md:self-auto shrink-0"
              style={{ backgroundColor: 'var(--vermilion)', color: '#070a1c' }}
            >
              기록 지우기
            </button>
          </div>
        </div>
      </footer>

      {/* 모바일 화면(< 768px)의 하단 탭바 5칸 (홈/세계관/캐릭터/연대기/증표). 엄지가 닿는 높이에 큰 아이콘 */}
      <nav
        ref={mobileNav.containerRef}
        aria-label="모바일 하단 탭바"
        className="mobile-tabbar md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t"
        style={{ fontFamily: 'var(--font-ui)' }}
      >
        {/* 선택된 칸 위쪽을 미끄러지는 금빛 별 표시줄 */}
        <TabComet box={mobileNav.box} placement="top" />
        {(
          [
            { id: 'home', label: '홈', icon: 'observatory' },
            { id: 'worldview', label: '세계관', icon: 'astrolabe' },
            { id: 'characters', label: '캐릭터', icon: 'bust' },
            { id: 'chronicles', label: '연대기', icon: 'quill' },
            { id: 'code', label: '증표', icon: 'seal' },
          ] as const
        ).map((tab) => {
          const active = activeSection === tab.id;
          const isCode = tab.id === 'code';
          return (
            <button
              key={tab.id}
              type="button"
              data-tab-key={tab.id}
              aria-current={active ? 'page' : undefined}
              aria-label={isCode ? '엔딩 코드 입력' : undefined}
              onClick={() => {
                if (isCode) {
                  setCodeModalOpen(true);
                } else {
                  handleNavigateSection(tab.id as MainSection);
                }
              }}
              className={`mobile-tab press ${active ? 'is-active' : ''} ${isCode ? 'is-code' : ''}`}
            >
              <span key={active ? 'on' : 'off'} className={`mobile-tab-icon ${active ? 'tab-icon-pop' : ''}`}>
                <GoldIcon
                  name={tab.icon}
                  size={22}
                  color={isCode ? 'var(--gold-btn-text)' : active ? 'var(--astro-gold)' : 'var(--text-dim)'}
                />
              </span>
              <span className="mobile-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 기록 지우기 확인 창 */}
      <ConfirmClearModal
        isOpen={confirmClearOpen}
        reachedLabel={chapters
          .filter((c) => openedChapters.includes(c.num))
          .map((c) => c.labelKo)
          .join(' · ')}
        unlockedEndings={chapters.reduce((n, ch) => n + ch.endings.filter((e) => e.unlocked).length, 0)}
        onCancel={closeConfirmClear}
        onConfirm={handleClearRecords}
      />

      {/* 엔딩 코드 입력 모달 (모바일 너비에서는 하단 시트, 데스크톱에서는 중앙 모달로 자동 전환) */}
      <CodeModal
        isOpen={codeModalOpen}
        onClose={() => setCodeModalOpen(false)}
        chapters={chapters}
        openedChapters={openedChapters}
        onApplyCodeSuccess={handleApplyCodeSuccess}
        onNavigateToChapter={(chId) => {
          const num = CHAPTER_COLORS[chId].num;
          const nextOpened = union(openedChapters, [num]);
          setOpenedChapters(nextOpened);
          setFocusChapter(num);
          saveChapterState(num, nextOpened);
          setActiveSection('chronicles');
        }}
      />

      {/* 앞선 장 펼치기 확인 창 */}
      <ChapterEntryModal
        chapter={entryTarget === null ? null : chapters.find((c) => c.num === entryTarget) ?? null}
        onCancel={cancelEnterChapter}
        onConfirm={confirmEnterChapter}
      />

      {/* 화면이 원형으로 열릴 때 그 가장자리를 따라 퍼지는 천구 고리 */}
      {ring && (
        <OrbitRing
          key={ring.id}
          x={ring.x}
          y={ring.y}
          r={ring.r}
          color={ring.color}
          transitionName={`orbit-ring-${ring.id}`}
        />
      )}

      {/* 토스트 알림 */}
      {toastMessage && (
        <div
          role="status"
          key={toastMessage}
          className="fixed bottom-16 md:bottom-6 right-4 md:right-6 z-50 max-w-sm p-4 astrolabe-box bg-[var(--bg-modal)] flex items-center gap-3 animate-toast-in"
          style={{ fontFamily: 'var(--font-ui)', color: 'var(--text-starlight)' }}
        >
          <GoldIcon name="star" size={18} />
          <div className="text-xs leading-relaxed flex-1">{toastMessage}</div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs text-[var(--text-dim)] hover:text-[var(--text-starlight)] cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
    </AccessContext.Provider>
  );
}
