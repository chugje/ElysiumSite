import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ADVENTURER_GUILD_INTRO,
  ADVENTURER_RANKS,
  CHAPTER_COLORS,
  ChapterData,
  ChapterId,
  FIRST_RANK_ROSTER,
  GLOSSARY_TERMS,
  MAGIC_ELEMENTS,
  MAGIC_UNCLASSIFIED,
  MAP_NATIONS,
  MapNationData,
  QUEST_STAGES,
  RACES_DATA,
  GUILD_BRANCHES,
} from '../data/elysiumData';
import { canUseViewTransitions, runCelestialTransition } from '../lib/celestialTransition';
import { useSlidingIndicator } from '../lib/useSlidingIndicator';
import { useMapViewport } from '../lib/useMapViewport';
import { StarDivider, TermText, WaxSeal } from './EngravingArt';
import { UnopenedNote } from './UnopenedNote';
import { canSee, chapterState, isOpen, openedScopeLabel, useAccess, withChapterNotes } from '../lib/access';
import {
  CAVES,
  COAST_PATH,
  GROSSBAIXEL,
  ISLETS_PATH,
  MAP_HEIGHT,
  MAP_WIDTH,
  MOUNTAINS,
  type MountainTone,
  NATION_SHAPES,
  RIVERS,
  LAKES,
  GREAT_CAVE,
  riverPieces,
  smoothPath,
  STRAIT_LABEL,
  TREES,
  UNCHARTED_ISLAND_PATH,
} from '../data/worldMap';

// 백과 소분류: 용어의 분류 이름(예: '지역 · 군사 (제1장)')을 여덟 묶음으로 모은다
const LEXICON_HIDDEN_KEY = 'elysium_lexicon_hidden_v1';
const LEXICON_GROUPS = [
  { id: 'myth', label: '신화 · 역사' },
  { id: 'faction', label: '세력 · 단체' },
  { id: 'threat', label: '재앙 · 위협' },
  { id: 'place', label: '지리 · 지역' },
  { id: 'people', label: '인물' },
  { id: 'races', label: '종족' },
  { id: 'magic', label: '마법' },
  { id: 'custom', label: '제도 · 풍습' },
] as const;
const lexiconGroupOf = (category: string): string => {
  const head = category.split(/[ (·]/)[0];
  if (head === '신화' || head === '역사') return 'myth';
  if (head === '재앙') return 'threat';
  if (head === '세력' || head === '길드' || category.startsWith('모험가 길드')) return 'faction';
  if (head === '지역' || head === '지리' || head === '국가') return 'place';
  if (head === '인물') return 'people';
  if (head === '종족') return 'races';
  if (head === '마법') return 'magic';
  return 'custom'; // 제도·풍습·교단 처분·플레이
};

// 퀘스트 위험 단계 눈금 색: 낮음(청록) → 보통 → 높음(금) → 극위험 → 측정 불가(진홍)
/** 신화 부록: 생명 · 시간 · 공간의 신. 원소 신 위의 계보는 교단조차 숨기는 금지된 영역이라 셋 모두 종장에서 드러난다 */
const CREATION_GODS: { title: string; latin: string; name: string; badge: string; revealAt: number | 'end'; desc: string }[] = [
  {
    title: '생명의 신',
    latin: 'VITA',
    name: '리보자임',
    badge: '원소의 신들의 근원',
    revealAt: 'end',
    desc: '생명을 관장합니다. 불의 푸에고, 얼음의 크리오니크, 물의 메르, 번개의 레이, 빛의 포스, 다섯 원소의 신은 모두 리보자임의 직계입니다.',
  },
  {
    title: '시간의 신',
    latin: 'TEMPUS',
    name: '엔트로피',
    badge: '창조의 존재',
    revealAt: 'end',
    desc: '시간을 관장합니다.',
  },
  {
    title: '공간의 신',
    latin: 'SPATIUM',
    name: '코스모스',
    badge: '창조의 존재',
    revealAt: 'end',
    desc: '공간을 관장합니다.',
  },
];

const QUEST_DANGER_COLORS = ['#a3c8d8', '#a3bfa6', '#cdb98a', '#c99a87', '#c46a7c'];

// 지도 전용 색: 16세기 성도처럼 먹빛 밤하늘에 양피지색 선
const INK = { sky: '#0b0e22', land: '#141a36', line: '#ece6d2', gold: '#e3c074' };

// 산 선 색: 성산만 금색으로 구분하고 나머지는 양피지색 계열
const MOUNTAIN_TONES: Record<MountainTone, string> = {
  rock: '#ece6d2',
  snow: '#ffffff',
  red: '#d9b9a4',
  holy: '#e3c074',
  darkgreen: '#b9c9b0',
};

/** 뾰족한 별 모양 path (points개 꼭짓점) */
const starPath = (cx: number, cy: number, outer: number, inner: number, points: number) => {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / points - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)} `;
  }
  return d + 'Z';
};

/** 매번 같은 자리에 별이 찍히도록 하는 고정 난수 */
const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** 바다에 흩뿌린 별 [x, y, 반지름, 불투명도] (땅 아래에 그려 바다에서만 보인다) */
const SEA_STARS: [number, number, number, number][] = (() => {
  const rand = seededRandom(1543);
  return Array.from({ length: 230 }, () => {
    const big = rand() < 0.07;
    return [
      Math.round(rand() * MAP_WIDTH),
      Math.round(rand() * MAP_HEIGHT),
      big ? 1.8 + rand() * 1.2 : 0.4 + rand() * 0.7,
      0.35 + rand() * 0.55,
    ] as [number, number, number, number];
  });
})();

/** 대해협 방향으로 흐르는 은하수 점묘 */
const MILKY_WAY: [number, number, number, number][] = (() => {
  const rand = seededRandom(1515);
  return Array.from({ length: 900 }, () => {
    const t = rand() * 1.9 - 0.45;
    const spread = (rand() + rand() + rand() - 1.5) * 46;
    const x = 355 + 255 * t - 0.68 * spread + Math.sin(t * 5) * 14;
    const y = 215 + 235 * t + 0.73 * spread;
    return [+x.toFixed(1), +y.toFixed(1), 0.35 + rand() * 0.5, 0.25 + rand() * 0.45] as [
      number,
      number,
      number,
      number,
    ];
  });
})();

/** 테두리 눈금: 16px마다 짧게, 다섯 번째마다 길게 */
const FRAME_TICKS = (() => {
  let d = '';
  for (let x = 16, i = 0; x < MAP_WIDTH - 14; x += 16, i++) {
    const len = i % 5 === 0 ? 10 : 5;
    d += `M${x} 4 v${len} M${x} ${MAP_HEIGHT - 4} v${-len} `;
  }
  for (let y = 16, i = 0; y < MAP_HEIGHT - 14; y += 16, i++) {
    const len = i % 5 === 0 ? 10 : 5;
    d += `M4 ${y} h${len} M${MAP_WIDTH - 4} ${y} h${-len} `;
  }
  return d;
})();
import { TabComet } from './CelestialEffects';

export type WorldviewSubTab = '지도' | '신화' | '도감' | '길드' | '백과';

/** 넓은 화면에서 보이는 하위 탭 이름 (휴대폰은 짧은 이름 그대로) */
const SUBTAB_LABELS: Record<WorldviewSubTab, string> = {
  지도: '지도',
  신화: '신화 · 계보',
  도감: '도감',
  길드: '모험가 길드',
  백과: '백과',
};

interface WorldviewViewProps {
  chapters: ChapterData[];
  focusChapter: number;
  reachedChapter: number;
  initialSubTab?: WorldviewSubTab;
  /** 펼치지 않은 앞선 장을 펼치기 (확인 창을 거친다) */
  onEnterChapter: (chNum: number) => void;
  onOpenCodeModal: () => void;
  onNavigateToChronicle: (chapterId: ChapterId) => void;
}

export const WorldviewView: React.FC<WorldviewViewProps> = ({
  chapters,
  focusChapter,
  reachedChapter,
  initialSubTab = '지도',
  onEnterChapter,
  onOpenCodeModal,
  onNavigateToChronicle,
}) => {
  const [subTab, setSubTab] = useState<WorldviewSubTab>(initialSubTab);
  const access = useAccess();

  // 펼친 장의 국가만 노출 (규칙 1: 펼치지 않은 장의 국가·지역은 그리지 않는다)
  const visibleNations = MAP_NATIONS.filter((n) => isOpen(access, n.chapterNum));
  const focusNations = visibleNations.filter((n) => n.chapterNum === focusChapter);
  const previousNations = visibleNations.filter((n) => n.chapterNum < focusChapter);

  // 1) 지도 상태: 시작 위치는 항상 중심 장의 첫 국가
  const [chapterFilter, setChapterFilter] = useState<number | 'ALL'>(focusChapter);
  const [hoveredNation, setHoveredNation] = useState<MapNationData | null>(null);
  const [selectedNation, setSelectedNation] = useState<MapNationData>(
    focusNations[0] || visibleNations[0]
  );

  // 4) 도감 상태: 중심 장의 국가가 먼저 선택되고, 앞선 장의 국가 묶음은 기본 접힘
  const [activeCompendiumNation, setActiveCompendiumNation] = useState<MapNationData>(
    focusNations[0] || visibleNations[0]
  );
  const [prevNationsExpanded, setPrevNationsExpanded] = useState<boolean>(false);

  // 5) 백과 상태
  const [selectedMagicId, setSelectedMagicId] = useState<string>('ice');
  // 백과에서 숨긴 소분류 (이 브라우저에만 기억)
  const [hiddenLexicon, setHiddenLexicon] = useState<Set<string>>(() => {
    try {
      const raw = window.localStorage.getItem(LEXICON_HIDDEN_KEY);
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(LEXICON_HIDDEN_KEY, JSON.stringify([...hiddenLexicon]));
    } catch {
      /* 저장할 수 없는 환경이면 이번 방문 동안만 유지 */
    }
  }, [hiddenLexicon]);
  const toggleLexiconGroup = (id: string) =>
    setHiddenLexicon((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  useEffect(() => {
    setChapterFilter(focusChapter);
    const defaultNation =
      MAP_NATIONS.find((n) => n.chapterNum === focusChapter) || MAP_NATIONS[0];
    setSelectedNation(defaultNation);
    setActiveCompendiumNation(defaultNation);
    setPrevNationsExpanded(false);
  }, [focusChapter, reachedChapter]);

  // 지도 보기 창: 끌어서 옮기고 두 손가락으로 확대한다. 크게 보기는 화면 전체를 덮는 창으로 띄운다.
  const [mapFull, setMapFull] = useState(false);
  const mapVp = useMapViewport(MAP_WIDTH, MAP_HEIGHT, subTab === '지도' ? (mapFull ? 2 : 1) : 0);
  const mapIsNarrow = () => (mapVp.frameRef.current?.clientWidth ?? 1024) < 700;
  const mapEnteredRef = useRef(false);
  // 지도 탭을 열거나 크게 보기를 켜고 끌 때: 좁은 화면이면 선택한 나라 둘레를 알맞게 확대해 보여 준다
  useEffect(() => {
    if (subTab !== '지도') {
      mapEnteredRef.current = false;
      return;
    }
    if (mapIsNarrow()) mapVp.focusOn(selectedNation.x, selectedNation.y, { maxWidth: 460, instant: true });
    mapEnteredRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, mapFull]);
  // 나라를 고르면 그 나라로 지도를 옮긴다 (넓은 화면에서는 안 보일 때만)
  useEffect(() => {
    if (subTab !== '지도' || !mapEnteredRef.current) return;
    if (mapIsNarrow()) mapVp.focusOn(selectedNation.x, selectedNation.y, { maxWidth: 460 });
    else mapVp.focusOn(selectedNation.x, selectedNation.y, { onlyIfHidden: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNation]);
  // 크게 보기 중에는 뒤 페이지가 움직이지 않게 하고, Esc 로 닫는다
  useEffect(() => {
    if (!mapFull) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMapFull(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mapFull]);
  useEffect(() => {
    if (subTab !== '지도') setMapFull(false);
  }, [subTab]);

  const focusChData = chapters.find((c) => c.num === focusChapter) || chapters[0];

  // 백과 소분류: 도달한 장까지의 용어를 묶고, 중심 장에서 처음 나온 말을 앞에 둔다
  const visibleRaces = RACES_DATA.filter((r) => canSee(access, r));
  const lexiconTerms = GLOSSARY_TERMS.filter((t) => canSee(access, t)).sort(
    (a, b) =>
      Number(b.chapterNum === focusChapter) - Number(a.chapterNum === focusChapter) ||
      a.chapterNum - b.chapterNum
  );
  const lexiconGroups = LEXICON_GROUPS.map((g) => {
    const terms = lexiconTerms.filter(
      (t) =>
        lexiconGroupOf(t.category) === g.id &&
        // 종족 카드와 같은 이름의 용어는 한 번만
        !(g.id === 'races' && visibleRaces.some((r) => r.name.startsWith(t.term)))
    );
    const extra = g.id === 'magic' ? MAGIC_ELEMENTS.length : g.id === 'races' ? visibleRaces.length : 0;
    return { ...g, terms, count: terms.length + extra };
  }).filter((g) => g.count > 0);
  const reachedChaptersList = chapters.filter((c) => isOpen(access, c.num));

  // 앞선 장 묶음 제목: 하나면 '제1장 · 제목', 여럿이면 '제1장~제N장'
  const previousOpened = reachedChaptersList.filter((c) => c.num < focusChapter);
  const previousChaptersLabel =
    previousOpened.length <= 1
      ? previousOpened.map((c) => `${c.labelKo} · ${c.title}`).join('')
      : `${previousOpened[0].labelKo}~${previousOpened[previousOpened.length - 1].labelKo}`;
  // 이 장으로 바로 들어와 아직 펼치지 않은 앞선 장
  const unopenedEarlier = chapters.filter(
    (c) => c.num < focusChapter && chapterState(access, c.num) === 'enterable'
  );

  const isChapterUnlocked = (chId: ChapterId) =>
    chapters.find((c) => c.id === chId)?.chronicleStatus === '해제됨';

  const subTabs: WorldviewSubTab[] = ['지도', '신화', '도감', '길드', '백과'];

  // 하위 탭 전환: 진행 방향(왼쪽→오른쪽 / 반대)으로 도판이 미끄러지며 바뀐다
  const [supportsViewTransitions] = useState<boolean>(canUseViewTransitions);
  const subNav = useSlidingIndicator<HTMLElement>(subTab);
  const tabEnterClass = supportsViewTransitions ? '' : 'animate-subview-enter';

  const changeSubTab = (next: WorldviewSubTab, beforeChange?: () => void) => {
    if (next === subTab) {
      beforeChange?.();
      return;
    }
    const dir: 1 | -1 = subTabs.indexOf(next) > subTabs.indexOf(subTab) ? 1 : -1;
    runCelestialTransition(
      () => {
        beforeChange?.();
        setSubTab(next);
      },
      { kind: 'sub', dir }
    );
  };

  const handleViewInCompendium = (nation: MapNationData) => {
    changeSubTab('도감', () => setActiveCompendiumNation(nation));
  };


  // 지도 그림 (평소 자리와 크게 보기 창에서 같은 것을 쓴다)
  const mapCanvas = (
            <div ref={mapVp.frameRef} className="map-frame bg-[var(--bg-abyss)]" {...mapVp.handlers}>
              <svg
                ref={mapVp.svgRef}
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 block w-full h-full select-none"
                role="img"
                aria-label="엘리시움 대륙 지도: 옛 천구도처럼 그린, 대해협을 사이에 둔 서대륙과 동대륙"
              >
                {/* 밤하늘 바탕 */}
                <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={INK.sky} />

                {/* 천구의 눈금: 동심원과 방사선 (16세기 성도의 적경·적위 선) */}
                <g stroke={INK.line} strokeWidth="0.5" opacity="0.22" pointerEvents="none">
                  {[120, 240, 360, 480, 600].map((r) => (
                    <circle key={r} cx="512" cy="384" r={r} strokeDasharray={r % 240 === 0 ? undefined : '1 4'} />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => {
                    const a = (i * Math.PI) / 6;
                    return (
                      <line
                        key={i}
                        x1={512 + Math.cos(a) * 40}
                        y1={384 + Math.sin(a) * 40}
                        x2={512 + Math.cos(a) * 700}
                        y2={384 + Math.sin(a) * 700}
                      />
                    );
                  })}
                  {/* 황도처럼 비스듬히 걸친 타원 */}
                  <ellipse cx="512" cy="384" rx="470" ry="250" transform="rotate(-18 512 384)" strokeDasharray="6 3" />
                </g>

                {/* 은하수: 대해협을 따라 흐르는 점묘 띠 */}
                <g fill={INK.line} pointerEvents="none">
                  {MILKY_WAY.map(([x, y, r, o], i) => (
                    <circle key={i} cx={x} cy={y} r={r} opacity={o} />
                  ))}
                </g>

                {/* 바다 위의 별 */}
                <g fill={INK.line} pointerEvents="none">
                  {SEA_STARS.map(([x, y, r, o], i) =>
                    r > 1.5 ? (
                      <path key={i} d={starPath(x, y, r * 2.6, r * 0.5, 4)} opacity={o} />
                    ) : (
                      <circle key={i} cx={x} cy={y} r={r} opacity={o} />
                    )
                  )}
                </g>

                {/* 땅: 동판화처럼 해안선 바깥에 옅은 겹선을 두른다 */}
                <g stroke={INK.line} strokeOpacity="0.16" strokeWidth="5" strokeLinejoin="round">
                  <path d={COAST_PATH} />
                  <path d={ISLETS_PATH} />
                  <path d={UNCHARTED_ISLAND_PATH} />
                </g>
                <g fill={INK.land} stroke={INK.line} strokeWidth="1" strokeLinejoin="round">
                  <path d={COAST_PATH} />
                  <path d={ISLETS_PATH} />
                  <path d={UNCHARTED_ISLAND_PATH} />
                </g>

                {/* 나라 경계: 미관측 나라는 점선으로만 */}
                {MAP_NATIONS.map((nation) => {
                  const shape = NATION_SHAPES[nation.id];
                  if (!shape) return null;
                  const reached = isOpen(access, nation.chapterNum);
                  const chColor = CHAPTER_COLORS[nation.chapterId].mapHex;
                  const isSelected = reached && selectedNation.id === nation.id;
                  const isMuted =
                    chapterFilter !== 'ALL' && chapterFilter !== nation.chapterNum;
                  if (!reached) {
                    return (
                      <path
                        key={`shape-${nation.id}`}
                        d={shape.path}
                        stroke={INK.line}
                        strokeOpacity="0.28"
                        strokeWidth="0.7"
                        strokeDasharray="1 3"
                      />
                    );
                  }
                  return (
                    <path
                      key={`shape-${nation.id}`}
                      d={shape.path}
                      fill={chColor}
                      fillOpacity={isSelected ? 0.3 : isMuted ? 0.05 : 0.14}
                      stroke={isSelected ? INK.gold : INK.line}
                      strokeOpacity={isSelected ? 1 : isMuted ? 0.45 : 0.8}
                      strokeWidth={isSelected ? 1.8 : 0.9}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-[fill-opacity] duration-200"
                      onMouseEnter={() => setHoveredNation(nation)}
                      onMouseLeave={() => setHoveredNation(null)}
                      onClick={() => setSelectedNation(nation)}
                    />
                  );
                })}

                {/* 세겐란트 안의 그로스바익셀 */}
                {visibleNations.some((n) => n.id === 'segenland') && (
                  <g pointerEvents="none">
                    <path
                      d={GROSSBAIXEL.path}
                      stroke={INK.line}
                      strokeOpacity="0.7"
                      strokeWidth="0.8"
                      strokeDasharray="3 2"
                    />
                    <text
                      x={GROSSBAIXEL.x - 4}
                      y={GROSSBAIXEL.y - 8}
                      textAnchor="end"
                      fontSize="10"
                      fontStyle="italic"
                      fontFamily="var(--font-roman), var(--font-ui)"
                      fill={INK.line}
                      opacity="0.75"
                    >
                      그로스바익셀
                    </text>
                  </g>
                )}

                {/* 호수: 해안선처럼 바깥에 옅은 겹선을 두르고 물빛으로 채운다 */}
                <g pointerEvents="none" strokeLinejoin="round">
                  {LAKES.map((lake, i) => {
                    const d = smoothPath(lake.points, true);
                    return (
                      <g key={`lake-${i}`}>
                        <path d={d} stroke={INK.line} strokeOpacity="0.16" strokeWidth="4" />
                        <path d={d} fill={INK.sky} stroke={INK.line} strokeWidth="0.9" />
                      </g>
                    );
                  })}
                </g>

                {/* 강: 상류는 가는 선, 하류로 갈수록 굵어지며 물길이 드러난다 */}
                <g strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
                  {RIVERS.map((river, i) => {
                    const pieces = riverPieces(river);
                    return (
                      <g key={`river-${i}`}>
                        {/* 바깥 물가 선 */}
                        <g stroke={INK.line} opacity="0.9">
                          {pieces.map((p, j) => (
                            <path key={j} d={p.d} strokeWidth={p.w + 1.3} />
                          ))}
                        </g>
                        {/* 안쪽 물길: 바다와 같은 빛으로 비워 겹선이 되게 한다 */}
                        <g stroke={INK.sky}>
                          {pieces
                            .filter((p) => p.w > 0.5)
                            .map((p, j) => (
                              <path key={j} d={p.d} strokeWidth={p.w} />
                            ))}
                        </g>
                      </g>
                    );
                  })}
                </g>

                {/* 숲: 작은 점 무리 */}
                <g fill={INK.line} opacity="0.4" pointerEvents="none">
                  {TREES.map(([x, y], i) => (
                    <path key={i} d={`M${x} ${y - 2.8} L${x + 1.9} ${y + 1.4} L${x - 1.9} ${y + 1.4} Z`} />
                  ))}
                </g>

                {/* 산과 동굴: 선으로만 새긴다 */}
                <g strokeWidth="1" strokeLinejoin="round" pointerEvents="none">
                  {MOUNTAINS.map((m, i) => (
                    <g
                      key={i}
                      transform={`translate(${m.x} ${m.y}) scale(${m.s})`}
                      stroke={MOUNTAIN_TONES[m.tone]}
                      fill={INK.land}
                      opacity="0.85"
                    >
                      <path d="M-11 6 L-3 -7 L3 2 L6 -3 L12 6" />
                      <path d="M-3 -7 L-1 0 M-3 -7 L-5 2 M6 -3 L7 3" strokeWidth="0.6" />
                    </g>
                  ))}
                  {CAVES.map((c, i) => (
                    <path
                      key={`cave-${i}`}
                      d={`M${c.x - 5} ${c.y + 3} A5 5.5 0 0 1 ${c.x + 5} ${c.y + 3} Z`}
                      fill={INK.sky}
                      stroke={INK.line}
                      strokeWidth="0.9"
                    />
                  ))}
                  {/* 슈레이드의 큰 동굴: 바위 언덕에 크게 벌어진 입구, 안쪽으로 이어지는 계단 */}
                  <g transform={`translate(${GREAT_CAVE.x} ${GREAT_CAVE.y})`}>
                    <path
                      d="M-17 7 L-14 1 L-11 -5 L-6 -10 L-1 -12 L4 -11 L9 -8 L13 -3 L15 2 L18 7 Z"
                      fill={INK.land}
                      stroke={MOUNTAIN_TONES.rock}
                    />
                    <path d="M-6 -10 L-4 -5 M4 -11 L3 -6 M13 -3 L10 0 M-14 1 L-11 2" stroke={MOUNTAIN_TONES.rock} strokeWidth="0.6" />
                    <path d="M-9 7 C-9 -2 -5 -6 0 -6 C5 -6 9 -2 9 7 Z" fill={INK.sky} stroke={INK.line} strokeWidth="1.1" />
                    <path d="M-5 7 C-5 2 -3 -1 0 -1 C3 -1 5 2 5 7" stroke={INK.line} strokeWidth="0.6" strokeDasharray="1.2 1.4" />
                    <path d="M-7 4.5 L7 4.5 M-6 2 L6 2" stroke={INK.line} strokeWidth="0.45" opacity="0.7" />
                  </g>
                </g>

                {/* 나침도 */}
                <g transform="translate(925 172)" pointerEvents="none" opacity="0.8">
                  <circle r="30" stroke={INK.line} strokeWidth="0.6" />
                  <circle r="26" stroke={INK.line} strokeWidth="0.4" strokeDasharray="1 2.4" />
                  <path d={starPath(0, 0, 22, 3.2, 8)} transform="rotate(22.5)" fill={INK.sky} stroke={INK.line} strokeWidth="0.5" />
                  <path d={starPath(0, 0, 30, 4.5, 4)} fill={INK.sky} stroke={INK.line} strokeWidth="0.7" />
                  <path d="M0 -30 L4.5 0 L0 0 Z M0 30 L-4.5 0 L0 0 Z M30 0 L0 4.5 L0 0 Z M-30 0 L0 -4.5 L0 0 Z" fill={INK.line} />
                  <text y="-35" textAnchor="middle" fontSize="11" fontFamily="var(--font-roman)" fill={INK.line}>
                    N
                  </text>
                </g>

                {/* 대해협·대륙 이름 */}
                <text
                  transform={`translate(${STRAIT_LABEL.x} ${STRAIT_LABEL.y}) rotate(${STRAIT_LABEL.angle})`}
                  textAnchor="middle"
                  fontSize="12"
                  letterSpacing="5"
                  fontStyle="italic"
                  fontFamily="var(--font-roman), var(--font-ui)"
                  fill={INK.line}
                  stroke={INK.sky}
                  strokeWidth="3"
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  대해협
                </text>
                <g fontFamily="var(--font-roman), var(--font-ui)" fill={INK.line} textAnchor="middle" pointerEvents="none">
                  <text x="236" y="556" fontSize="19" fontStyle="italic" letterSpacing="6" opacity="0.7">
                    서대륙
                  </text>
                  <text x="726" y="164" fontSize="19" fontStyle="italic" letterSpacing="6" opacity="0.7">
                    동대륙
                  </text>
                </g>

                {/* 범례 */}
                <g
                  transform="translate(22 22)"
                  fontFamily="var(--font-roman), var(--font-ui)"
                  fontSize="10.5"
                  fill={INK.line}
                  pointerEvents="none"
                >
                  <rect width="104" height="117" fill={INK.sky} stroke={INK.line} strokeWidth="0.8" />
                  <rect x="3" y="3" width="98" height="111" fill="none" stroke={INK.line} strokeWidth="0.4" />
                  <g transform="translate(18 18) scale(0.6)" fill="none" stroke={MOUNTAIN_TONES.rock} strokeWidth="1.6">
                    <path d="M-11 6 L-3 -7 L3 2 L6 -3 L12 6" />
                  </g>
                  <text x="32" y="22">산맥</text>
                  <g transform="translate(18 35) scale(0.6)" fill="none" stroke={MOUNTAIN_TONES.holy} strokeWidth="1.6">
                    <path d="M-11 6 L-3 -7 L3 2 L6 -3 L12 6" />
                  </g>
                  <text x="32" y="39">성산 아토스</text>
                  <path d="M13 56 A5 5.5 0 0 1 23 56 Z" fill={INK.sky} stroke={INK.line} strokeWidth="0.9" />
                  <text x="32" y="56">동굴</text>
                  <path d="M14 66 L15.9 70.2 L12.1 70.2 Z M20 65 L21.9 69.2 L18.1 69.2 Z" opacity="0.6" />
                  <text x="32" y="73">숲</text>
                  <path d="M10 88 C15 83 20 92 26 86" stroke={INK.line} strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  <path d="M10 88 C15 83 20 92 26 86" stroke={INK.sky} strokeWidth="1" fill="none" strokeLinecap="round" />
                  <text x="32" y="90">강</text>
                  <path d="M11 106 C11 101 17 99 22 101 C27 103 26 108 20 108 C15 108 11 109 11 106 Z" fill={INK.sky} stroke={INK.line} strokeWidth="0.9" />
                  <text x="32" y="107">호수</text>
                </g>

                {/* 나라 표식: 별 하나와 이름 (나라끼리 선으로 잇지 않는다) */}
                {visibleNations.map((nation) => {
                  const chColor = CHAPTER_COLORS[nation.chapterId].mapHex;
                  const chRoman = CHAPTER_COLORS[nation.chapterId].roman;
                  const isSelected = selectedNation.id === nation.id;
                  const isHovered = hoveredNation?.id === nation.id;
                  const isMuted =
                    chapterFilter !== 'ALL' && chapterFilter !== nation.chapterNum;
                  const isSealPinned = isChapterUnlocked(nation.chapterId);
                  const label = nation.mapLabel ?? nation.name;
                  const labelWidth = label.length * 12.5 + 8;
                  // 이름이 지도 테두리 밖으로 나가지 않도록 안쪽으로 당긴다
                  const labelShift =
                    Math.min(0, MAP_WIDTH - 20 - (nation.x + labelWidth / 2)) +
                    Math.max(0, 20 - (nation.x - labelWidth / 2));

                  return (
                    <g
                      key={nation.id}
                      transform={`translate(${nation.x}, ${nation.y})`}
                      className="cursor-pointer transition-opacity duration-200"
                      style={{ opacity: isMuted ? 0.5 : 1 }}
                      onMouseEnter={() => setHoveredNation(nation)}
                      onMouseLeave={() => setHoveredNation(null)}
                      onClick={() => setSelectedNation(nation)}
                    >
                      <circle r="16" fill="transparent" />
                      {(isSelected || isHovered) && (
                        <>
                          <circle r="13" stroke={INK.gold} strokeWidth="0.9" />
                          <circle r="16" stroke={INK.gold} strokeWidth="0.5" strokeDasharray="1 3" />
                        </>
                      )}
                      <path
                        d={starPath(0, 0, isSelected ? 10 : 8, isSelected ? 2.6 : 2.1, 8)}
                        fill={isSelected ? INK.gold : INK.line}
                        stroke={INK.sky}
                        strokeWidth="0.6"
                      />
                      <circle r="1.6" fill={INK.sky} />
                      {isSealPinned && (
                        <path d={starPath(11, -11, 4, 1, 4)} fill={INK.gold} />
                      )}
                      <g
                        transform={`translate(${labelShift}, 25)`}
                        stroke={INK.sky}
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        strokeLinejoin="round"
                        textAnchor="middle"
                      >
                        <text
                          fontSize="13"
                          fontWeight={isSelected ? 'bold' : 'normal'}
                          fontFamily="var(--font-roman), var(--font-ui)"
                          fill={isSelected ? INK.gold : INK.line}
                        >
                          {label}
                        </text>
                        <text
                          y="12"
                          fontSize="9.5"
                          fontStyle="italic"
                          letterSpacing="1"
                          fontFamily="var(--font-roman)"
                          fill={chColor}
                        >
                          {`Cap. ${chRoman}`}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* 눈금을 새긴 겹테두리 */}
                <g pointerEvents="none">
                  <path
                    fillRule="evenodd"
                    fill={INK.sky}
                    d={`M0 0 H${MAP_WIDTH} V${MAP_HEIGHT} H0 Z M14 14 V${MAP_HEIGHT - 14} H${MAP_WIDTH - 14} V14 Z`}
                  />
                  <rect x="4" y="4" width={MAP_WIDTH - 8} height={MAP_HEIGHT - 8} stroke={INK.line} strokeWidth="1.2" />
                  <rect x="14" y="14" width={MAP_WIDTH - 28} height={MAP_HEIGHT - 28} stroke={INK.line} strokeWidth="0.6" />
                  <path d={FRAME_TICKS} stroke={INK.line} strokeWidth="0.6" />
                </g>
              </svg>

              {hoveredNation && (
                <div
                  className="hover-only absolute top-3 left-3 z-20 max-w-xs p-3 double-rule-gold bg-[var(--bg-modal)] pointer-events-none"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <strong className="text-xs font-bold text-[var(--text-starlight)]">
                      {hoveredNation.name}
                    </strong>
                    <span
                      className="text-[11px]"
                      style={{ color: CHAPTER_COLORS[hoveredNation.chapterId].hex }}
                    >
                      ✦ {CHAPTER_COLORS[hoveredNation.chapterId].labelKo} · {hoveredNation.regionGroup}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-dim)]">{hoveredNation.oneLine}</p>
                </div>
              )}

              {/* 지도 조작 단추: 확대 · 축소 · 전체 · 크게 보기 */}
              <div className="map-controls" data-map-control>
                <button type="button" aria-label="확대" onClick={() => mapVp.zoomBy(0.6)}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
                </button>
                <button type="button" aria-label="축소" onClick={() => mapVp.zoomBy(1 / 0.6)}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" /></svg>
                </button>
                <button type="button" aria-label="지도 전체 보기" onClick={() => mapVp.fit()}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="6.5" />
                    <path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={mapFull ? '크게 보기 닫기' : '지도 크게 보기'}
                  aria-pressed={mapFull}
                  onClick={() => setMapFull((v) => !v)}
                >
                  {mapFull ? (
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
                  ) : (
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" /></svg>
                  )}
                </button>
              </div>
            </div>
  );

  // 휴대폰: 작은 표식을 정확히 누르기 어려우니 나라 이름 칩으로 바로 고른다
  const mapChips = (
              <div
                className="swipe-row mobile-only-lg px-4 py-3 border-t border-[var(--rule-outer)] bg-[var(--bg-abyss)]"
                style={{ fontFamily: 'var(--font-ui)' }}
                aria-label="나라 바로 고르기"
              >
                {visibleNations
                  .filter((n) => chapterFilter === 'ALL' || n.chapterNum === chapterFilter)
                  .map((n) => {
                    const on = selectedNation.id === n.id;
                    const c = CHAPTER_COLORS[n.chapterId];
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedNation(n)}
                        aria-pressed={on}
                        className="press inline-flex items-center gap-1.5 min-h-[38px] px-3 text-[13px] single-rule cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: on ? c.hex : 'var(--bg-box)',
                          color: on ? '#070a1c' : 'var(--text-starlight)',
                          borderColor: on ? c.hex : undefined,
                          fontWeight: on ? 700 : 500,
                        }}
                      >
                        <span style={{ color: on ? '#070a1c' : c.hex, fontFamily: 'var(--font-roman)' }}>
                          {c.roman}
                        </span>
                        {n.mapLabel ?? n.name}
                      </button>
                    );
                  })}
              </div>
  );

  // 신의 계보: 위에서 아래로 먼저 있었던 신 순서
  const atEnd = reachedChapter >= chapters.length;
  type GenealogyGod = { key: string; name: string; role: string; desc: string; hidden?: boolean; wide?: boolean };
  const genealogyTiers: { key: string; title: string; note: string; gods: GenealogyGod[] }[] = [
    ...(atEnd
      ? [{
          key: 'primordial',
          title: '태초의 존재',
          note: '모든 것보다 먼저 있었던 존재입니다.',
          gods: [{ key: 'quantum', name: '퀀텀', role: '창조와 소멸', desc: '창조와 소멸을 관장합니다.' }],
        }]
      : []),
    {
      key: 'creation',
      title: atEnd ? '창조의 존재 · 생명, 시간, 공간의 신' : '생명, 시간, 공간의 신',
      note: '세상의 바탕인 생명과 시간과 공간을 관장하는 신들입니다.',
      gods: CREATION_GODS.map((g) => {
        const seen = reachedChapter >= (g.revealAt === 'end' ? chapters.length : g.revealAt);
        return seen
          ? { key: g.latin, name: g.name, role: g.title, desc: g.desc }
          : { key: g.latin, name: '이름 미상', role: g.title, desc: '아직 드러나지 않았습니다.', hidden: true };
      }),
    },
    {
      key: 'old',
      title: '옛 신들 · 올드 데우스',
      note: '태초에 나타나 대륙을 빚은 수백의 신입니다. 신들의 전쟁 뒤 극히 일부를 빼고 모두 죽거나 봉인된 것으로 알려져 있으며, 힘이 남은 신들을 올드 데우스라 부릅니다.',
      gods: [
        {
          key: 'elements',
          wide: true,
          name: '푸에고 · 크리오니크 · 메르 · 레이 · 포스',
          role: '원소의 신',
          desc:
            '화염, 얼음, 물, 번개, 빛의 신입니다. 원소 마법 다섯 계통이 이들의 권능이라는 것은 누구나 알며, 탑과 학파가 이들의 이름을 씁니다. 신들이 사라진 뒤에도 마법은 마르지 않았습니다.' +
            (atEnd ? ' 다섯 모두 생명의 신 리보자임의 직계입니다.' : ''),
        },
        {
          key: 'peccaton',
          name: '페카톤',
          role: '죄업의 신',
          desc: '지옥의 신이자 영혼감옥의 주인입니다. 죽은 자를 심판하며, 죽은 자들의 세계와 드레드를 창조했습니다. 신들의 전쟁에는 나서지 않았습니다.',
        },
        {
          // 전쟁의 신 브륜: 교단 정설에도 나오는 이름이라 처음부터 보인다 (변화의 신이었다는 것은 종장에서)
          key: 'war',
          name: '브륜',
          role: atEnd ? '전쟁의 신 · 본래 변화의 신' : '전쟁의 신',
          desc:
            '거대한 용의 모습을 한 전쟁의 신입니다. 교단 정설에 따르면 마지막 전쟁에서 13인의 영웅 가운데 열둘이 브륜과 싸웠습니다.' +
            (atEnd ? ' 본래 변화의 신이었으나 신들의 전쟁을 거치며 전쟁의 신이 되었습니다.' : ''),
        },
      ],
    },
    {
      key: 'church',
      title: '교단이 섬기는 신',
      note: '교단은 신들의 전쟁을 끝내고 홀로 살아남아 세상의 주인이 된 유일신이라 가르칩니다.',
      gods: [
        {
          key: 'truth',
          name: atEnd ? '「진리」 · 베리타스' : '「진리」',
          role: '멘다시움 교단의 유일신',
          desc: atEnd
            ? '교단이 「진리」라 부르는 신의 이름은 베리타스입니다.'
            : '멘다시움 교단이 섬깁니다. 그 정체는 유적과 기록의 단서로만 조금씩 드러납니다.',
        },
      ],
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* 세계관 머리: 상자 없이 하늘 위에 바로 놓인 큰 제목, 뒤로 흘러나가는 'Atlas' */}
      <header
        className="page-masthead"
        style={{ '--rail-color': focusChData.colorHex } as React.CSSProperties}
      >
        <span className="masthead-word" aria-hidden="true">
          Atlas
        </span>
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-sm font-semibold" style={{ color: focusChData.colorHex, fontFamily: 'var(--font-ui)' }}>
              {openedScopeLabel(access, chapters)} 공개된 정보
            </p>
            <h1 className="masthead-title" style={{ fontFamily: 'var(--font-heading)' }}>
              세계관 서고
            </h1>
          </div>

          <nav
            ref={subNav.containerRef}
            aria-label="세계관 하위 구역"
            className="hidden md:flex flex-wrap items-center gap-2 relative pb-2 lg:mr-4"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            {subTabs.map((tab) => {
              const active = subTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  data-tab-key={tab}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => changeSubTab(tab)}
                  className={`skew-tab px-4 py-2 text-[14px] cursor-pointer ${active ? 'font-bold' : 'font-medium'}`}
                  style={{ color: active ? '#ffffff' : 'var(--text-starlight)' }}
                >
                  <span>{SUBTAB_LABELS[tab]}</span>
                </button>
              );
            })}
            {/* 선택된 하위 탭 아래를 굴러가는 별 표시줄 */}
            <TabComet box={subNav.box} />
          </nav>
        </div>
        <div className="masthead-rule" aria-hidden="true" />
      </header>

      {/* 휴대폰: 상단 바 바로 아래에 붙어 따라오는 하위 탭 (스크롤해도 바로 바꿀 수 있게) */}
      <nav aria-label="세계관 하위 구역" className="atlas-subtabs md:hidden" style={{ fontFamily: 'var(--font-ui)' }}>
        {subTabs.map((tab) => {
          const active = subTab === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                changeSubTab(tab);
                // 탭을 바꾸면 도판 머리로 올려 준다
                const top = document.querySelector('.atlas-subtabs')?.getBoundingClientRect().top ?? 0;
                if (top <= 60) window.scrollTo({ top: window.scrollY + top - 56, behavior: 'smooth' });
              }}
              className={`press atlas-subtab ${active ? 'is-active' : ''}`}
            >
              <span className="atlas-subtab-label">{tab}</span>
            </button>
          );
        })}
      </nav>

      {/* 하위 탭 도판: 탭을 바꾸면 이 영역만 진행 방향으로 미끄러진다 */}
      <div className="atlas-plate">
      {/* =========================================================
          1) 지도: 도달한 장의 영역만 별빛과 금빛 선으로 드러나고,
                  아직 닿지 않은 곳은 별빛 없는 어둠(#080B1E)으로 표현
         ========================================================= */}
      {subTab === '지도' && (
        <div key="tab-map" className={`double-rule bg-[var(--bg-box)] overflow-hidden ${tabEnterClass}`}>
          {/* 상단 컨트롤 바 & 도달한 장 필터 칩 */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 md:p-5 border-b border-[var(--rule-outer)] bg-[var(--bg-abyss)]">
            <div>
              <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                엘리시움 대륙 지도
              </h2>
            </div>

            {/* 도달한 장만 필터 칩으로 노출 */}
            <div
              className="swipe-row swipe-row--wrap-md -mx-4 px-4 md:mx-0 md:px-0 items-center gap-1.5"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              {reachedChaptersList.length > 1 && (
                <button
                  type="button"
                  onClick={() => setChapterFilter('ALL')}
                  className="press px-3 md:px-2.5 min-h-[38px] md:min-h-0 py-1 text-[13px] md:text-xs single-rule cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor:
                      chapterFilter === 'ALL' ? 'var(--astro-gold)' : 'var(--bg-box)',
                    color:
                      chapterFilter === 'ALL' ? 'var(--gold-btn-text)' : 'var(--text-starlight)',
                  }}
                >
                  전체
                </button>
              )}
              {reachedChaptersList.map((ch) => {
                const isSelected = chapterFilter === ch.num;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setChapterFilter(ch.num)}
                    className="press px-3 md:px-2.5 min-h-[38px] md:min-h-0 py-1 text-[13px] md:text-xs single-rule cursor-pointer transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: isSelected ? ch.colorHex : 'var(--bg-box)',
                      color: isSelected ? '#070a1c' : ch.colorHex,
                      borderColor: ch.colorHex,
                      fontWeight: isSelected ? 700 : 500,
                    }}
                  >
                    ✦ {ch.roman} · {ch.labelKo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 지도 캔버스 + 오른쪽 서랍 패널 */}
          <div className="flex flex-col lg:flex-row">
            {mapFull ? (
              <div className="relative flex-1 min-w-0 map-frame map-frame--away" aria-hidden="true" />
            ) : (
              <div className="relative flex-1 min-w-0">
                {mapCanvas}
                {mapChips}
              </div>
            )}
            {mapFull &&
              createPortal(
                <div className="map-fullscreen" role="dialog" aria-modal="true" aria-label="엘리시움 대륙 지도 크게 보기">
                  {mapCanvas}
                  <div className="map-full-caption" style={{ fontFamily: 'var(--font-ui)' }}>
                    <div className="min-w-0">
                      <strong style={{ color: CHAPTER_COLORS[selectedNation.chapterId].hex }}>
                        {CHAPTER_COLORS[selectedNation.chapterId].roman} · {selectedNation.name}
                      </strong>
                      <p>{selectedNation.oneLine}</p>
                    </div>
                    <button
                      type="button"
                      className="press single-rule"
                      onClick={() => {
                        setMapFull(false);
                        window.setTimeout(
                          () => document.getElementById('map-nation-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                          60
                        );
                      }}
                    >
                      자세히
                    </button>
                  </div>
                  {mapChips}
                </div>,
                document.body
              )}

            {/* 오른쪽 국가 요약 서랍 패널 */}
            <aside
              id="map-nation-panel"
              key={selectedNation.id}
              className="w-full lg:w-[340px] border-t lg:border-t-0 lg:border-l border-[var(--rule-outer)] p-5 md:p-6 bg-[var(--bg-box)] flex flex-col justify-between animate-drawer-enter"
            >
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-[var(--rule-outer)] pb-3 mb-4">
                  <div>
                    <span
                      className="text-xs block"
                      style={{
                        fontFamily: 'var(--font-ui)',
                        color: CHAPTER_COLORS[selectedNation.chapterId].hex,
                      }}
                    >
                      ✦ {CHAPTER_COLORS[selectedNation.chapterId].labelKo} 무대 · {selectedNation.regionGroup}
                    </span>
                    <h3
                      className="text-[22px] font-bold mt-0.5"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {selectedNation.name}
                    </h3>
                  </div>
                  <WaxSeal
                    chapterId={selectedNation.chapterId}
                    state={isChapterUnlocked(selectedNation.chapterId) ? 'unlocked' : 'sealed'}
                    size={38}
                  />
                </div>

                <div className="space-y-3 text-sm mb-6" style={{ fontFamily: 'var(--font-ui)' }}>
                  <div className="p-2.5 single-rule bg-[var(--bg-abyss)]">
                    <span className="text-xs text-[var(--text-dim)] block">정치 체제</span>
                    <strong className="text-[var(--text-starlight)]">{selectedNation.polity}</strong>
                  </div>
                  <p
                    className="text-[15px] leading-relaxed"
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    {selectedNation.overview}
                  </p>
                </div>
              </div>

              <div
                className="space-y-2 pt-3 border-t border-[var(--rule-outer)]"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                <button
                  type="button"
                  onClick={() => handleViewInCompendium(selectedNation)}
                  className="w-full py-2.5 px-4 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--astro-gold)',
                    color: 'var(--gold-btn-text)',
                  }}
                >
                  도감에서 상세 보기 →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToChronicle(selectedNation.chapterId)}
                  className="w-full py-2 px-4 text-xs font-medium single-rule bg-[var(--bg-abyss)] cursor-pointer"
                  style={{ color: 'var(--silver-blue)' }}
                >
                  {CHAPTER_COLORS[selectedNation.chapterId].labelKo} 연대기로 이동
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* =========================================================
          2) 신화 · 계보: 멘다시움 교단 공인 정사, 그 아래 지금까지 관측된 신의 계보
         ========================================================= */}
      {subTab === '신화' && (
        <div key="tab-myth" className={`space-y-6 ${tabEnterClass}`}>
          <section className="astrolabe-box bg-[var(--bg-box)] p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-outer)] pb-4 mb-6">
              <div>
                <h2 className="text-[26px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  멘다시움 교단이 전하는 신화
                </h2>
              </div>
            </div>

            <div className="manuscript-measure space-y-5 text-[17px] leading-[1.75]">
              <p>
                <TermText
                  reachedChapter={reachedChapter}
                  text="태초에 갑작스레 나타난 수백의 신이 공허한 대륙에 빛과 권능을 입혀 바다와 숲을 만들고, 마지막으로 지성체에게 숨을 불어넣었습니다. 신들은 저마다 고대국가를 세웠으나 곧 서로를 정복하고 약탈했고, 복수와 분노로 번진 신들의 전쟁이 대륙 전체를 피바다로 만들었습니다. 전쟁이 끝났을 때 신들은 극히 일부를 빼고 모두 죽거나 봉인되었고, 전쟁을 끝내신 「진리」만이 살아남아 세상의 진정한 주인이 되셨습니다. 사제들이 쓰는 빛 가운데 교단이 공인한 갈래는 「진리」께서 내리시는 신성력입니다."
                />
              </p>
              {focusChapter === 2 && isOpen(access, 2) && (
                <p className="p-4 single-rule bg-[var(--bg-abyss)]">
                  <strong
                    className="block text-sm mb-1"
                    style={{ fontFamily: 'var(--font-ui)', color: CHAPTER_COLORS.II.hex }}
                  >
                    ✦ 마법의 성지의 기원
                  </strong>
                  <TermText
                    reachedChapter={reachedChapter}
                    text="천 년 전 고대제국은 흡혈족과 언데드를 막으려 요새 도시 하나를 세웠고, 고대제국의 대마법사 루카렌 알테리우스가 그 도시를 주축으로 마법을 체계적으로 연구하기 시작했습니다. 수백 년 동안 인류의 보루였던 그 도시가 오늘날 마법의 성지 알테리온 공국입니다."
                  />
                </p>
              )}
              <p>
                <TermText
                  reachedChapter={reachedChapter}
                  text="미약하게나마 힘이 남은 신들은 오늘날 '위대했던 존재', 올드 데우스라는 멸칭으로 불립니다. 드레드 군단은 죄업의 신 페카톤이 빚은 불사의 죄인들이니, 신실한 자들은 멘다시움 교단이 공인한 경전 너머의 어둠을 들여다보아서는 안 됩니다."
                />
              </p>
            </div>
          </section>

          {/* 계보: 오래된 신부터 아래로. 아직 드러나지 않은 신은 장이 진행되면 채워진다 */}
          <section id="genealogy" className="double-rule bg-[var(--bg-box)] p-5 sm:p-6 md:p-8 scroll-mt-24">
            <div className="border-b border-[var(--rule-outer)] pb-4 mb-6">
              <h2 className="text-[26px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                신의 계보
              </h2>
              <p className="text-sm text-[var(--text-dim)] mt-1" style={{ fontFamily: 'var(--font-body)' }}>
                먼저 있었던 신부터 차례로 적었습니다. 아직 드러나지 않은 신은 이야기가 진행되면 채워집니다.
              </p>
            </div>

            <ol className="genealogy-tiers max-w-3xl mx-auto">
              {genealogyTiers.map((tier) => (
                <li key={tier.key} className="genealogy-tier">
                  <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                    {tier.title}
                  </h3>
                  <p className="text-sm text-[var(--text-dim)] mt-0.5 mb-3" style={{ fontFamily: 'var(--font-body)' }}>
                    {tier.note}
                  </p>
                  <div className={`grid grid-cols-1 gap-3 ${tier.gods.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                    {tier.gods.map((g) => (
                      <div key={g.key} className={`p-4 single-rule bg-[var(--bg-abyss)] ${g.wide ? 'sm:col-span-2' : ''}`}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span
                            className="text-[17px] font-bold"
                            style={{ fontFamily: 'var(--font-heading)', color: g.hidden ? 'var(--text-dim)' : undefined }}
                          >
                            {g.name}
                          </span>
                          <span className="text-xs shrink-0" style={{ fontFamily: 'var(--font-ui)', color: 'var(--astro-gold)' }}>
                            {g.role}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-dim)] mt-1.5" style={{ fontFamily: 'var(--font-body)' }}>
                          {g.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {/* =========================================================
          3) 도감:
             - 첫 묶음(펼침): 중심 장의 국가들 (예: 중심 2이면 클레베르 제국·알테리온 공국)
             - 아래 접힌 묶음: '앞선 장의 국가 (제1장~직전 장)'
             - 도달 장 이후의 국가는 그리지 않음
         ========================================================= */}
      {subTab === '도감' && (
        <div key="tab-compendium" className={`space-y-6 ${tabEnterClass}`}>
          {/* 첫 번째 묶음 (항상 펼침): 중심 장의 국가 */}
          <section className="double-rule bg-[var(--bg-box)] p-6">
            <div
              className="flex items-center justify-between pb-3 mb-5 border-b-2"
              style={{ borderColor: focusChData.colorHex }}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: focusChData.colorHex }}>✦</span>
                <h2 className="text-[22px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  {focusChData.labelKo} 무대의 나라 ({focusNations.length})
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {focusNations.map((nation) => {
                const isSelected = activeCompendiumNation.id === nation.id;
                return (
                  <button
                    key={nation.id}
                    type="button"
                    onClick={() => setActiveCompendiumNation(nation)}
                    className={`p-4 text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'astrolabe-box bg-[var(--bg-abyss)]'
                        : 'single-rule bg-[var(--bg-sky)] hover:bg-[var(--bg-abyss)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3
                          className="text-lg font-bold"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {nation.name}
                        </h3>
                      </div>
                      <WaxSeal
                        chapterId={nation.chapterId}
                        state={isChapterUnlocked(nation.chapterId) ? 'unlocked' : 'sealed'}
                        size={34}
                      />
                    </div>
                    <p
                      className="text-xs text-[var(--text-dim)] mb-2"
                      style={{ fontFamily: 'var(--font-ui)' }}
                    >
                      정체: {nation.polity}
                    </p>
                    <p className="text-sm text-[var(--text-starlight)] line-clamp-2">
                      {nation.oneLine}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 선택된 국가 상세 화면 (중심 장의 단락이 먼저 펼쳐짐) */}
          <section
            key={activeCompendiumNation.id}
            className="astrolabe-box bg-[var(--bg-box)] p-6 md:p-8 space-y-5 animate-subview-enter"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rule-outer)] pb-4">
              <div className="flex items-center gap-3.5">
                <WaxSeal
                  chapterId={activeCompendiumNation.chapterId}
                  state={
                    isChapterUnlocked(activeCompendiumNation.chapterId) ? 'unlocked' : 'sealed'
                  }
                  size={48}
                />
                <div>
                  <span
                    className="text-xs block"
                    style={{
                      fontFamily: 'var(--font-ui)',
                      color: CHAPTER_COLORS[activeCompendiumNation.chapterId].hex,
                    }}
                  >
                    ✦ {CHAPTER_COLORS[activeCompendiumNation.chapterId].labelKo} ·{' '}
                    {activeCompendiumNation.regionGroup}
                  </span>
                  <h3
                    className="text-[26px] md:text-[30px] font-bold"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {activeCompendiumNation.name}
                  </h3>
                </div>
              </div>
              <span
                className="text-xs px-3 py-1 single-rule bg-[var(--bg-abyss)]"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--text-dim)' }}
              >
                {activeCompendiumNation.polity}
              </span>
            </div>

            {activeCompendiumNation.epigraphQuote && (
              <blockquote className="double-rule bg-[var(--bg-abyss)] p-5">
                <p
                  className="text-lg italic mb-1.5"
                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-starlight)' }}
                >
                  {activeCompendiumNation.epigraphQuote}
                </p>
                <footer className="text-xs text-right text-[var(--text-dim)]">
                  —— {activeCompendiumNation.epigraphAuthor}
                </footer>
              </blockquote>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                <h4
                  className="text-base font-bold mb-2 pb-1.5 border-b border-[var(--rule-inner)]"
                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
                >
                  개요
                </h4>
                <p className="manuscript-measure text-[16px]">
                  <TermText
                    reachedChapter={reachedChapter}
                    text={activeCompendiumNation.overview}
                    skipNationId={activeCompendiumNation.id}
                  />
                </p>
              </div>
              <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                <h4
                  className="text-base font-bold mb-2 pb-1.5 border-b border-[var(--rule-inner)]"
                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
                >
                  사회와 문화
                </h4>
                <p className="manuscript-measure text-[16px]">
                  <TermText
                    reachedChapter={reachedChapter}
                    text={activeCompendiumNation.society}
                    skipNationId={activeCompendiumNation.id}
                  />
                </p>
                {activeCompendiumNation.customs && activeCompendiumNation.customs.length > 0 && (
                  <dl className="nation-entries mt-3 pt-3 border-t border-[var(--rule-inner)]">
                    {activeCompendiumNation.customs.map((c) => (
                      <div key={c.name}>
                        <dt>{c.name}</dt>
                        <dd>{c.desc}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              {activeCompendiumNation.landmarks.length > 0 && (
                <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                  <h4
                    className="text-base font-bold mb-2 pb-1.5 border-b border-[var(--rule-inner)]"
                    style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
                  >
                    명소
                  </h4>
                  <dl className="nation-entries">
                    {activeCompendiumNation.landmarks.map((lm) => (
                      <div key={lm.name}>
                        <dt>{lm.name}</dt>
                        <dd>{lm.desc}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {activeCompendiumNation.figures && activeCompendiumNation.figures.length > 0 && (
                <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                  <h4
                    className="text-base font-bold mb-2 pb-1.5 border-b border-[var(--rule-inner)]"
                    style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
                  >
                    {activeCompendiumNation.figuresLabel ?? '인물'}
                  </h4>
                  <dl className="nation-entries">
                    {activeCompendiumNation.figures.map((f) => (
                      <div key={f.name}>
                        <dt>{f.name}</dt>
                        <dd>{f.desc}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            {/* 숨은 기록 카드 (연대기 엔딩 코드로 개방) */}
            <div className="p-5 double-rule bg-[var(--bg-abyss)]">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <span
                  className="text-xs font-bold"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--vermilion)' }}
                >
                  ✦ 숨은 기록 · {activeCompendiumNation.sealedRecordTitle}
                </span>
              </div>
              {isChapterUnlocked(activeCompendiumNation.chapterId) ? (
                <p className="manuscript-measure text-[16px]">
                  {activeCompendiumNation.sealedContent}
                </p>
              ) : (
                <div
                  className="flex items-center justify-between flex-wrap gap-3 pt-1"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  <span className="text-xs text-[var(--text-dim)]">
                    {activeCompendiumNation.sealedRequirement}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCodeModal}
                    className="px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--astro-gold)',
                      color: 'var(--gold-btn-text)',
                    }}
                  >
                    엔딩 코드 입력
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 이 장으로 바로 들어와 펼치지 않은 앞선 장이 있으면, 그 장의 나라는 가려 두었다고 알린다 */}
          <UnopenedNote chapters={unopenedEarlier} what="나라는" onEnter={onEnterChapter} />

          {/* 이전 장의 국가 묶음: '앞선 장의 국가'로 아래에 접어 둠 (규칙 1) */}
          {previousNations.length > 0 && (
            <section className="double-rule bg-[var(--bg-abyss)] p-5">
              <button
                type="button"
                onClick={() => setPrevNationsExpanded(!prevNationsExpanded)}
                className="w-full flex items-center justify-between text-left cursor-pointer"
                style={{
                  borderLeft: `3px solid ${CHAPTER_COLORS.I.hex}`,
                  paddingLeft: '12px',
                }}
              >
                <div className="flex items-center gap-2">
                  <span style={{ color: CHAPTER_COLORS.I.hex }}>✦</span>
                  <strong
                    className="text-base font-bold"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    앞선 장의 나라 — {previousChaptersLabel} ({previousNations.length})
                  </strong>
                </div>
                <span
                  className="text-xs font-semibold"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--silver-blue)' }}
                >
                  {prevNationsExpanded ? '접기 ▴' : '펼치기 ▾'}
                </span>
              </button>

              {prevNationsExpanded && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-[var(--rule-outer)] animate-unfurl">
                  {previousNations.map((nation) => (
                    <button
                      key={nation.id}
                      type="button"
                      onClick={() => setActiveCompendiumNation(nation)}
                      className="p-4 text-left single-rule bg-[var(--bg-box)] hover:border-[var(--astro-gold)] cursor-pointer"
                    >
                      <span
                        className="text-[11px] block"
                        style={{
                          color: CHAPTER_COLORS[nation.chapterId].hex,
                          fontFamily: 'var(--font-ui)',
                        }}
                      >
                        ✦ {CHAPTER_COLORS[nation.chapterId].labelKo} · {nation.regionGroup}
                      </span>
                      <h4
                        className="text-base font-bold mt-0.5"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {nation.name}
                      </h4>
                      <p className="text-xs text-[var(--text-dim)] mt-1 line-clamp-2">
                        {nation.oneLine}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* =========================================================
          4) 모험가 길드: 소개 → 퀘스트 위험 단계 → 등급 사다리 → 1등급 명부
         ========================================================= */}
      {subTab === '길드' && (
        <div key="tab-guild" className={`space-y-6 ${tabEnterClass}`}>
          <section className="double-rule bg-[var(--bg-box)] p-5 sm:p-6 space-y-6" aria-labelledby="guild-title">
            <header className="space-y-2">
              <h3 id="guild-title" className="text-[22px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                모험가 길드의 의뢰 단계와 모험가 등급
              </h3>
              <p className="manuscript-measure text-[15px] leading-[1.8]" style={{ fontFamily: 'var(--font-body)' }}>
                <TermText text={ADVENTURER_GUILD_INTRO} reachedChapter={reachedChapter} />
              </p>
              <ul
                className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[var(--text-dim)]"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                <li>
                  길드장 <strong className="text-[var(--text-starlight)]">로베르트</strong> (옛 1등급 「지도자」 · 현 2등급)
                </li>
                {GUILD_BRANCHES.filter((b) => isOpen(access, b.chapterNum)).map((b) => (
                  <li key={b.name}>
                    {b.label} <strong className="text-[var(--text-starlight)]">{b.name}</strong>
                    {b.note ? ` ${b.note}` : ''}
                  </li>
                ))}
              </ul>
            </header>

            {/* 퀘스트 위험 단계: 단계가 오를수록 눈금이 차고 색이 짙어진다 */}
            <div className="space-y-3">
              <h4 className="text-[17px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                퀘스트 위험 단계
              </h4>
              <ol className="quest-scale" style={{ fontFamily: 'var(--font-ui)' }}>
                {QUEST_STAGES.map((q) => (
                  <li
                    key={q.stage}
                    className="quest-step"
                    style={{ '--danger': QUEST_DANGER_COLORS[q.level - 1] } as React.CSSProperties}
                  >
                    <div className="quest-step-head">
                      <span className="quest-step-no">{q.level}</span>
                      <span className="min-w-0">
                        <strong className="quest-step-name">{q.name}</strong>
                        <span className="quest-step-latin">{q.latin}</span>
                      </span>
                    </div>
                    <div className="quest-meter" role="img" aria-label={`위험도 ${q.level}/5 · ${q.danger}`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={n <= q.level ? 'is-on' : ''} />
                      ))}
                    </div>
                    <dl className="quest-step-facts">
                      <div>
                        <dt>위험도</dt>
                        <dd className="quest-step-danger">{q.danger}</dd>
                      </div>
                      <div>
                        <dt>맡는 등급</dt>
                        <dd>{q.minRank}</dd>
                      </div>
                    </dl>
                    <p className="quest-step-desc">
                      <TermText text={q.desc} reachedChapter={reachedChapter} />
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-5">
              {/* 등급 사다리: 위가 1등급 */}
              <div className="space-y-3">
                <h4 className="text-[17px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  모험가 등급
                </h4>
                <ol className="space-y-1.5" style={{ fontFamily: 'var(--font-ui)' }}>
                  {ADVENTURER_RANKS.map((rk) => (
                    <li
                      key={rk.rank}
                      className="grid grid-cols-[4.2rem_minmax(0,1fr)] gap-x-3 p-3 single-rule bg-[var(--bg-abyss)]"
                    >
                      <strong className="text-[15px] text-[var(--astro-gold)] whitespace-nowrap">{rk.rank}</strong>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <strong className="text-[14px] text-[var(--text-starlight)]">{rk.title}</strong>
                          <span className="text-[12px] text-[var(--text-dim)]">{rk.badge}</span>
                        </span>
                        <span className="block mt-0.5 text-[13px] leading-relaxed text-[var(--text-dim)]">
                          {rk.desc}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 1등급 명부 */}
              <div className="space-y-3">
                <h4 className="text-[17px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  1등급 모험가 명부
                </h4>
                <div className="p-4 single-rule bg-[var(--bg-abyss)] space-y-3" style={{ fontFamily: 'var(--font-ui)' }}>
                  <p className="text-[13px] text-[var(--text-dim)]">한 시대에 최대 다섯 명.</p>
                  <ul className="space-y-1.5 text-[14px]">
                    {FIRST_RANK_ROSTER.current.map((p) => (
                      <li key={p.name} className="flex items-baseline gap-2">
                        <span className="text-[var(--astro-gold)] min-w-[5rem] shrink-0 whitespace-nowrap">「{p.epithet}」</span>
                        <strong className="text-[var(--text-starlight)]">{p.name}</strong>
                        {p.note && <span className="text-[12px] text-[var(--text-dim)]">{p.note}</span>}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3 border-t border-[var(--rule-outer)] space-y-1.5">
                    <span className="block text-[12px] text-[var(--text-dim)]">옛 1등급</span>
                    <ul className="space-y-1.5 text-[14px]">
                      {FIRST_RANK_ROSTER.former.map((p) => (
                        <li key={p.name} className="flex items-baseline gap-2">
                          <span className="text-[var(--silver-blue)] min-w-[5rem] shrink-0 whitespace-nowrap">「{p.epithet}」</span>
                          <strong className="text-[var(--text-starlight)]">{p.name}</strong>
                          <span className="text-[12px] text-[var(--text-dim)]">{p.note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =========================================================
          5) 백과: 소분류마다 접고 펼 수 있다 (숨긴 소분류는 이 브라우저에 기억)
             - 도달한 장까지의 용어만 보이고, 중심 장에서 처음 나온 말이 각 소분류 맨 앞에 온다
         ========================================================= */}
      {subTab === '백과' && (
        <div key="tab-encyclopedia" className={`space-y-4 ${tabEnterClass}`}>
          <section className="double-rule bg-[var(--bg-box)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-[22px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  세계관 백과
                </h2>
              </div>
              <div className="flex gap-2" style={{ fontFamily: 'var(--font-ui)' }}>
                <button
                  type="button"
                  onClick={() => setHiddenLexicon(new Set())}
                  disabled={lexiconGroups.every((g) => !hiddenLexicon.has(g.id))}
                  className="press min-h-[40px] md:min-h-0 px-3.5 py-1.5 text-[13px] md:text-xs single-rule bg-[var(--bg-abyss)] cursor-pointer disabled:opacity-40 disabled:cursor-default"
                >
                  모두 펼치기
                </button>
                <button
                  type="button"
                  onClick={() => setHiddenLexicon(new Set(lexiconGroups.map((g) => g.id)))}
                  disabled={lexiconGroups.every((g) => hiddenLexicon.has(g.id))}
                  className="press min-h-[40px] md:min-h-0 px-3.5 py-1.5 text-[13px] md:text-xs single-rule bg-[var(--bg-abyss)] cursor-pointer disabled:opacity-40 disabled:cursor-default"
                >
                  모두 숨기기
                </button>
              </div>
            </div>

            {/* 소분류 칩: 켜져 있으면 보이고, 누르면 그 소분류를 숨긴다 */}
            <div
              className="swipe-row swipe-row--wrap-md -mx-5 px-5 sm:-mx-6 sm:px-6 md:mx-0 md:px-0"
              role="group"
              aria-label="소분류 보이기 · 숨기기"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              {lexiconGroups.map((g) => {
                const shown = !hiddenLexicon.has(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={shown}
                    onClick={() => toggleLexiconGroup(g.id)}
                    className={`lexicon-chip press ${shown ? 'is-on' : ''}`}
                  >
                    <span aria-hidden="true">{shown ? '✦' : '✧'}</span>
                    {g.label}
                    <span className="lexicon-chip-count">{g.count}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {lexiconGroups.map((g) => {
            const open = !hiddenLexicon.has(g.id);
            return (
              <section
                key={g.id}
                className={`lexicon-group double-rule bg-[var(--bg-box)] ${open ? '' : 'is-folded'}`}
                aria-labelledby={`lexicon-${g.id}`}
              >
                <button
                  type="button"
                  id={`lexicon-${g.id}`}
                  aria-expanded={open}
                  onClick={() => toggleLexiconGroup(g.id)}
                  className="lexicon-group-head"
                >
                  <span className="lexicon-group-title">{g.label}</span>
                  <span className="lexicon-group-count">{g.count}</span>
                  <span className="lexicon-group-toggle">{open ? '숨기기 ▴' : '펼치기 ▾'}</span>
                </button>

                {open && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 space-y-4 animate-unfurl">
                    {/* 마법: 일곱 계통 → 미분류 → 금기 경고 → 관련 용어 */}
                    {g.id === 'magic' && (
                      <>
                        <p className="text-[13px] text-[var(--text-dim)]" style={{ fontFamily: 'var(--font-ui)' }}>
                          마법은 불·얼음·물·번개·땅·빛·공허의 일곱 계통과 그 밖의 미분류 마법으로 나뉩니다. 원소 다섯 계통은
                          옛 신들의 권능이고, 땅과 공허는 출처가 밝혀지지 않았습니다. 신들이 사라진 뒤에도 마법은 마르지
                          않았습니다.
                          {reachedChapter >= chapters.length && ' 그 원소의 신들은 모두 생명의 존재 리보자임의 직계입니다.'}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2" style={{ fontFamily: 'var(--font-ui)' }}>
                          {MAGIC_ELEMENTS.map((el) => (
                            <button
                              key={el.id}
                              type="button"
                              onClick={() => setSelectedMagicId(el.id)}
                              aria-pressed={selectedMagicId === el.id}
                              className={`press w-full text-left p-3 single-rule cursor-pointer text-[13px] ${
                                selectedMagicId === el.id ? 'bg-[var(--bg-abyss)] border-[var(--astro-gold)]' : ''
                              }`}
                            >
                              <strong className="text-[var(--astro-gold)]">{el.name}</strong>
                              <span className="text-[var(--text-starlight)]"> · {el.source}</span>
                              {selectedMagicId === el.id && (
                                <span className="block mt-1 text-[var(--text-dim)]">{withChapterNotes(access, el.desc, el.notes)}</span>
                              )}
                            </button>
                          ))}
                        </div>
                        <p className="text-[13px] text-[var(--text-dim)]" style={{ fontFamily: 'var(--font-ui)' }}>
                          <strong className="text-[var(--text-starlight)]">미분류 마법</strong> — 일곱 계통과 금기 마법 어디에도
                          속하지 않는 {MAGIC_UNCLASSIFIED.join('·')}. 주술은 문신이나 저주처럼 대가와 조건을 거는 술입니다.
                        </p>
                        <div
                          className="p-3 double-rule-rubric bg-[var(--bg-abyss)] text-[13px]"
                          style={{ fontFamily: 'var(--font-ui)', color: 'var(--vermilion)' }}
                        >
                          <strong>금기 마법 경고:</strong> 고대마법과 혈마법(사령술)은 대륙 전역에서 엄격한 이단입니다. 사용하거나
                          비호한 사실이 드러나면 멘다시움 교단의 추적과 심판 대상이 됩니다.
                        </div>
                      </>
                    )}

                    {/* 종족 */}
                    {g.id === 'races' && (
                      <p className="text-[13px] text-[var(--text-dim)]" style={{ fontFamily: 'var(--font-ui)' }}>
                        대륙에는 인간 외에도 여러 종족이 삽니다.
                        {isOpen(access, 1) &&
                          ' 북부에서는 대부분 보기 드물어, 북부 사람들은 이종족을 호기심이나 경계심으로 대합니다. 북부에 뿌리내린 종족은 드워프, 정령, 용족입니다.'}
                        {isOpen(access, 2) &&
                          ' 마법의 성지 알테리온에는 대륙 곳곳의 종족이 모여들며, 엘프나 세이렌 같은 장생종도 드물지 않습니다.'}
                      </p>
                    )}
                    {g.id === 'races' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {visibleRaces.map((race) => (
                          <div key={race.name} className="p-3.5 single-rule bg-[var(--bg-abyss)]">
                            <strong className="text-[15px] block" style={{ fontFamily: 'var(--font-heading)' }}>
                              {race.name}
                            </strong>
                            <p className="text-[13px] text-[var(--text-dim)] mt-1">
                              {withChapterNotes(access, race.trait, race.notes)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 용어 카드 */}
                    {g.terms.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {g.terms.map((item) => {
                          // 세계 공통 용어는 장 표시를 달지 않는다
                          const ch = item.common ? undefined : chapters.find((c) => c.num === item.chapterNum);
                          const isFocus = !item.common && item.chapterNum === focusChapter;
                          return (
                            <article
                              key={item.term}
                              className="p-4 single-rule bg-[var(--bg-abyss)]"
                              style={isFocus && ch ? { boxShadow: `inset 3px 0 0 ${ch.colorHex}` } : undefined}
                            >
                              <div className="flex items-start justify-between gap-3 mb-1">
                                <strong
                                  className="text-base font-bold"
                                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
                                >
                                  {item.term}
                                </strong>
                                {ch && (
                                  <span
                                    className="shrink-0 text-[11.5px] whitespace-nowrap"
                                    style={{ fontFamily: 'var(--font-ui)', color: isFocus ? ch.colorHex : 'var(--text-dim)' }}
                                  >
                                    {isFocus ? `✦ ${ch.labelKo}` : ch.labelKo}
                                  </span>
                                )}
                              </div>
                              <p className="text-[14px] leading-relaxed text-[var(--text-starlight)]">
                                {withChapterNotes(access, item.definition, item.notes)}
                              </p>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
};
