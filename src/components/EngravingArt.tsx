import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CHAPTER_COLORS, ChapterData, ChapterId, HOVER_TERMS, PORTRAIT_BASES } from '../data/elysiumData';
import { canSee, chapterState, useAccess, withChapterNotes } from '../lib/access';

/* 1. 1.5px 금빛 선 아이콘 (인장, 깃펜, 아스트롤라베, 별, 천문대, 인물 흉상) */
export const GoldIcon: React.FC<{
  name: 'seal' | 'quill' | 'astrolabe' | 'star' | 'observatory' | 'bust';
  size?: number;
  color?: string;
  className?: string;
}> = ({ name, size = 18, color = 'var(--astro-gold)', className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {name === 'seal' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="6" strokeDasharray="2 2" />
          <path d="M12 7L13.4 10.6L17 12L13.4 13.4L12 17L10.6 13.4L7 12L10.6 10.6L12 7Z" />
        </g>
      )}
      {name === 'quill' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 4C14 4 9 8 7 14L4 20L10 17C16 15 20 10 20 4Z" />
          <path d="M4 20L13 11" />
        </g>
      )}
      {name === 'astrolabe' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="13" r="8" />
          <ellipse cx="12" cy="13" rx="8" ry="3.2" transform="rotate(-25 12 13)" />
          <path d="M12 2V5M9 3H15M12 5V21" />
        </g>
      )}
      {name === 'observatory' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20V12A8 8 0 0 1 20 12V20" />
          <path d="M3 20H21M12 4V8M9.5 9.5L14.5 6.5" />
          <path d="M10 20V15H14V20" />
        </g>
      )}
      {name === 'bust' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4.5 20.5C4.5 16.4 7.9 14 12 14S19.5 16.4 19.5 20.5" />
        </g>
      )}
      {name === 'star' && (
        <path
          d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/* 2. 구분선 가운데 ✦ (Star Rule Divider) */
export const StarDivider: React.FC<{ color?: string; className?: string }> = ({
  color = 'var(--astro-gold)',
  className = '',
}) => (
  <div className={`flex items-center gap-3 my-4 select-none ${className}`} aria-hidden="true">
    <div className="flex-1 h-px" style={{ backgroundColor: 'var(--rule-outer)' }} />
    <span className="text-xs leading-none" style={{ color }}>
      ✦
    </span>
    <div className="flex-1 h-px" style={{ backgroundColor: 'var(--rule-outer)' }} />
  </div>
);

/* 3. 대륙 천문 문장 (Header Logo Crest) */
export const ContinentCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 36,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="29" stroke="var(--astro-gold)" strokeWidth="1.4" />
    <circle
      cx="32"
      cy="32"
      r="25"
      stroke="var(--astro-gold)"
      strokeWidth="0.9"
      strokeDasharray="2 3"
    />
    <ellipse
      cx="32"
      cy="32"
      rx="25"
      ry="10"
      stroke="var(--silver-blue)"
      strokeWidth="1"
      transform="rotate(-28 32 32)"
    />
    <ellipse
      cx="32"
      cy="32"
      rx="25"
      ry="10"
      stroke="var(--astro-gold)"
      strokeWidth="1"
      transform="rotate(28 32 32)"
    />
    <path
      d="M32 10L35.5 26.5L52 32L35.5 37.5L32 54L28.5 37.5L12 32L28.5 26.5L32 10Z"
      fill="var(--bg-box)"
      stroke="var(--astro-gold)"
      strokeWidth="1.4"
    />
    <circle cx="32" cy="32" r="3.5" fill="var(--astro-gold)" />
  </svg>
);

/* 4. 진척 인장: 얇은 궤도 호 위의 장 수만큼의 별 (Ⅰ~Ⅷ, 終 / 해제는 장 색으로 빛나는 별, 봉인은 빈 테두리) */
export const OrbitalProgressStars: React.FC<{
  chapters: ChapterData[];
  focusChapter: number;
  /** 펼친 장은 그 장으로, 펼칠 수 있는 앞선 장은 펼치기 확인 창으로 */
  onSelectChapter?: (chNum: number) => void;
  compact?: boolean;
}> = ({ chapters, focusChapter, onSelectChapter, compact = false }) => {
  const access = useAccess();
  const width = compact ? 210 : 268;
  const height = compact ? 36 : 42;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 268 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none shrink-0"
      aria-label={`진척 인장 ${chapters.length}칸 궤도 별`}
    >
      {/* 얇은 궤도 호 (Orbital Arc) */}
      <path
        d="M 14 29 Q 134 9 254 29"
        stroke="var(--astro-gold)"
        strokeOpacity="0.45"
        strokeWidth="1"
        fill="none"
      />
      {chapters.map((ch, idx) => {
        const t = chapters.length > 1 ? idx / (chapters.length - 1) : 0;
        const x = 18 + t * 232;
        // 이차 베지어 곡선 y 좌표 근사
        const y = (1 - t) * (1 - t) * 28 + 2 * (1 - t) * t * 10 + t * t * 28;
        const state = chapterState(access, ch.num);
        const isUnlocked = state === 'open' && ch.chronicleStatus === '해제됨';
        const isReached = state !== 'locked';
        const isFocus = ch.num === focusChapter;

        return (
          <g
            key={ch.id}
            transform={`translate(${x}, ${y})`}
            onClick={() => isReached && onSelectChapter && onSelectChapter(ch.num)}
            className={isReached && onSelectChapter ? 'cursor-pointer' : ''}
          >
            {isFocus && (
              <circle
                cx="0"
                cy="0"
                r="11"
                stroke={ch.colorHex}
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            )}
            {isUnlocked ? (
              /* 해제는 장 색으로 빛나는 별 */
              <path
                d="M0 -8L2.1 -2.1L8 0L2.1 2.1L0 8L-2.1 2.1L-8 0L-2.1 -2.1L0 -8Z"
                fill={ch.colorHex}
                stroke="var(--astro-gold)"
                strokeWidth="0.9"
              />
            ) : (
              /* 봉인은 빈 테두리 */
              <path
                d="M0 -6.5L1.7 -1.7L6.5 0L1.7 1.7L0 6.5L-1.7 1.7L-6.5 0L-1.7 -1.7L0 -6.5Z"
                fill="var(--bg-abyss)"
                stroke="var(--text-dim)"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
            )}
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="var(--font-roman)"
              fill={isUnlocked ? ch.colorHex : 'var(--text-dim)'}
              opacity={isUnlocked ? 1 : 0.65}
            >
              {ch.roman}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* 5. 별 문양 밀랍 인장 컴포넌트 */
export type WaxSealState = 'sealed' | 'cracking' | 'shattered' | 'preparing' | 'unlocked';

export const WaxSeal: React.FC<{
  chapterId: ChapterId;
  state?: WaxSealState;
  size?: number;
  spinning?: boolean;
  className?: string;
}> = ({ chapterId, state = 'sealed', size = 48, spinning = false, className = '' }) => {
  const chapterInfo = CHAPTER_COLORS[chapterId];
  const isPreparing = state === 'preparing';
  const isShattered = state === 'shattered';
  const isCracking = state === 'cracking';
  const isUnlocked = state === 'unlocked';

  const baseColor = isPreparing
    ? 'var(--bg-abyss)'
    : isUnlocked
      ? 'var(--bg-box)'
      : 'var(--vermilion)';

  const rimColor = isPreparing
    ? 'var(--text-dim)'
    : isUnlocked
      ? chapterInfo.hex
      : 'var(--astro-gold)';

  const starFill = isUnlocked
    ? chapterInfo.hex
    : isPreparing
      ? 'var(--text-dim)'
      : '#e1e8f0';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${spinning ? 'animate-seal-spin' : ''} ${className}`}
      aria-label={`${chapterInfo.roman}장 별 문양 밀랍 인장`}
    >
      {isShattered ? (
        <g>
          <path
            d="M8 18C7 11 13 6 22 6L21 21L9 23Z"
            fill="var(--vermilion)"
            stroke="var(--astro-gold)"
            strokeWidth="1.2"
            transform="translate(-2, -2) rotate(-8 16 16)"
          />
          <path
            d="M26 6C35 7 42 14 41 24L26 22Z"
            fill={chapterInfo.hex}
            stroke="var(--astro-gold)"
            strokeWidth="1.2"
            transform="translate(3, -1) rotate(9 32 16)"
          />
          <path
            d="M11 28L23 26L26 42C16 42 10 36 11 28Z"
            fill="var(--vermilion)"
            stroke="var(--astro-gold)"
            strokeWidth="1.2"
            transform="translate(-1, 3) rotate(6 18 34)"
          />
          <path
            d="M24 14L26.5 21.5L34 24L26.5 26.5L24 34L21.5 26.5L14 24L21.5 21.5L24 14Z"
            fill={chapterInfo.hex}
          />
        </g>
      ) : (
        <g>
          <path
            d="M24 3C30 3 34 5.5 38.5 9.5C42.5 14 45 18 45 24C45 30 42.5 34.5 38.5 38.5C34.5 42.5 30 45 24 45C18 45 13.5 42.5 9.5 38.5C5.5 34.5 3 30 3 24C3 18 5.5 13.5 9.5 9.5C13.5 5.5 18 3 24 3Z"
            fill={baseColor}
            stroke={rimColor}
            strokeWidth="1.5"
            strokeDasharray={isPreparing ? '3 2' : undefined}
          />
          {/* 내측 아스트롤라베 눈금 링 */}
          <circle
            cx="24"
            cy="24"
            r="16.5"
            stroke="var(--astro-gold)"
            strokeOpacity={isPreparing ? 0.35 : 0.85}
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          {/* 팔각 별 문양 (Star Motif) */}
          <path
            d="M24 10L26.8 19.5L36 24L26.8 28.5L24 38L21.2 28.5L12 24L21.2 19.5L24 10Z"
            fill={starFill}
            fillOpacity={isUnlocked ? 0.9 : 0.25}
            stroke={starFill}
            strokeWidth="1.3"
          />
          <circle cx="24" cy="24" r="2.5" fill={starFill} />
          {isCracking && (
            <g stroke="var(--astro-gold)" strokeWidth="1.8" strokeLinecap="round">
              <path d="M12 10L21 20L18 26L26 29L35 40" />
              <path d="M36 12L25 22L29 27" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

/* 6. 장 색 금박 머리글자 (Illuminated Drop Cap) */
export const ChapterDropCap: React.FC<{
  letter: string;
  chapterId?: ChapterId;
  isRubric?: boolean;
  size?: 'md' | 'lg';
}> = ({ letter, chapterId = 'I', isRubric = false, size = 'lg' }) => {
  const inkColor = isRubric ? 'var(--vermilion)' : CHAPTER_COLORS[chapterId].hex;
  const boxDim = size === 'lg' ? 'w-16 h-16 text-4xl' : 'w-12 h-12 text-2xl';

  return (
    <span
      className={`relative inline-flex items-center justify-center float-left mr-3.5 mt-1 mb-1 select-none shrink-0 ${boxDim}`}
      style={{
        backgroundColor: 'var(--bg-box)',
        border: `1px solid ${inkColor}`,
        outline: '1px solid var(--astro-gold)',
        outlineOffset: '-4px',
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle cx="32" cy="32" r="26" stroke="var(--astro-gold)" strokeWidth="0.7" strokeDasharray="2 3" />
        <path d="M4 14L14 4M50 4L60 14M4 50L14 60M50 60L60 50" stroke="var(--astro-gold)" strokeWidth="1" />
      </svg>
      <span
        className="relative z-10 font-bold"
        style={{
          color: inkColor,
          fontFamily: 'var(--font-heading)',
        }}
      >
        {letter}
      </span>
    </span>
  );
};

/* 7. 인물 초상: GitHub 저장소(chugje/elysium1)의 이미지를 불러오고, 없으면 준비 중 판 */
export type ExpressionType = '평소' | '화남' | '슬픔' | '놀람' | '부끄러움' | '의문' | '웃음' | '전투';

/** 감정 코드 순서 (파일 이름의 숫자 1~8) */
export const EXPRESSIONS: ExpressionType[] = ['평소', '화남', '슬픔', '놀람', '부끄러움', '의문', '웃음', '전투'];

/**
 * 초상 이미지를 찾는 순서. 앞의 것이 안 열리면 다음 것을 쓴다.
 * 1) 단일 HTML 파일에 심어 둔 이미지 (window.__ELYSIUM_PORTRAITS__, 외부 주소를 막는 미리보기 화면용)
 * 2) 그 장의 이미지 저장소 (PORTRAIT_BASES: 제1장은 GitHub chugje/elysium1, 제2장은 Cloudflare R2 ely2)
 * 저장소에 이미지를 새로 올리거나 바꾸면 사이트를 다시 빌드하지 않아도 그대로 반영된다.
 */
const PORTRAIT_EXTENSIONS = ['png', 'jpg', 'webp'];

declare global {
  interface Window {
    __ELYSIUM_PORTRAITS__?: Record<string, string>;
  }
}

export const portraitUrls = (
  characterId: string,
  imageCode: string,
  mood: number,
  chapterId: ChapterId = 'I'
): string[] => {
  const embedded =
    typeof window !== 'undefined' ? window.__ELYSIUM_PORTRAITS__?.[`${characterId}-${mood}`] : undefined;
  return [
    ...(embedded ? [embedded] : []),
    ...(PORTRAIT_BASES[chapterId] ?? []).map((base) => `${base}${imageCode}-${mood}.webp`),
  ];
};

/** 저장소에 있는 표정 가운데 보여 줄 것: 원하는 표정이 없으면 첫 표정(대개 평소) */
/** 저장소에 없는 표정이면 moods 의 첫 글자 표정으로 대신한다 (예: 토마소 '325' → 없는 표정은 3) */
export const pickMood = (mood: number, moods?: string) => {
  if (!moods) return mood;
  const list = moods.split('').map(Number);
  return list.includes(mood) ? mood : list[0] ?? mood;
};

/**
 * 인물 초상.
 * - imageUrl 을 주면 그 주소를 쓴다.
 * - imageCode 가 있으면 저장소의 '코드-감정.webp' 를 쓰고, 그 표정이 안 열리면 평소(1) 이미지로 돌아간다.
 * - 둘 다 없으면 characters/{id}.png·.jpg·.webp 를 찾는다.
 * - 아무것도 없으면 '초상화 준비 중' 판을 보여 준다.
 */
export const CharacterPortrait: React.FC<{
  characterId: string;
  name?: string;
  expression?: ExpressionType;
  goldFrameActive?: boolean;
  size?: 'card' | 'detail' | 'mini';
  imageUrl?: string;
  imageCode?: string;
  /** 이미지가 있는 장 (장마다 저장소가 다르다) */
  chapterId?: ChapterId;
  /** 저장소에 있는 감정 코드 (예: '1234678') */
  moods?: string;
  className?: string;
}> = ({
  characterId,
  name,
  expression = '평소',
  goldFrameActive = false,
  size = 'card',
  imageUrl,
  imageCode,
  chapterId = 'I',
  moods,
  className = '',
}) => {
  const mood = pickMood(EXPRESSIONS.indexOf(expression) + 1, moods);
  const firstMood = pickMood(1, moods);
  const candidates = imageUrl
    ? [imageUrl]
    : imageCode
      ? [
          ...portraitUrls(characterId, imageCode, mood, chapterId),
          ...(mood !== firstMood ? portraitUrls(characterId, imageCode, firstMood, chapterId) : []),
        ]
      : PORTRAIT_EXTENSIONS.map((ext) => `characters/${characterId}.${ext}`);
  const candidateKey = candidates.join('|');
  const [tryIndex, setTryIndex] = useState(0);
  useEffect(() => setTryIndex(0), [candidateKey]);
  const src = candidates[tryIndex];

  // 원본 이미지는 1280×768(5:3) 가로 도판이다. 상세 창은 잘리지 않게 그대로, 카드는 얼굴 쪽을 잘라 보여 준다.
  const aspectClass =
    size === 'detail'
      ? 'aspect-[5/3]'
      : size === 'mini'
        ? 'aspect-square'
        : 'aspect-[4/5] md:aspect-[5/3]';
  const initial = (name ?? characterId).trim().charAt(0);

  return (
    <div
      className={`portrait-plate ${goldFrameActive ? 'portrait-plate--lit' : ''} relative ${aspectClass} w-full overflow-hidden select-none ${className}`}
    >
      {src ? (
        <img
          key={src}
          src={src}
          alt={name ? `${name} 초상` : ''}
          loading="lazy"
          onError={() => setTryIndex((i) => i + 1)}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: size === 'detail' ? 'center' : '50% 18%' }}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 200 200" className="portrait-plate-rings">
            <circle cx="100" cy="100" r="92" />
            <circle cx="100" cy="100" r="74" strokeDasharray="1 4" />
            <ellipse cx="100" cy="100" rx="92" ry="30" transform="rotate(-20 100 100)" />
            <line x1="8" y1="100" x2="192" y2="100" strokeDasharray="2 5" />
          </svg>
          <span className="portrait-plate-initial">{initial}</span>
          {size !== 'mini' && <span className="portrait-plate-note">초상화 준비 중</span>}
        </div>
      )}
    </div>
  );
};

/* 8. 용어 점선 밑줄 & 호버 정의 팝오버 (도달 장 이하의 용어만 활성화)
   팝오버는 body 에 붙여 화면 좌표로 띄운다. 패널의 잘린 모서리(clip-path)에 가려지거나
   문단 줄 안으로 끼어들어 글자가 깨지는 일이 없도록 하기 위함이다. */
type TermPopover = { key: string; term: (typeof HOVER_TERMS)[number]; rect: DOMRect };

const POPOVER_WIDTH = 288;

export const TermText: React.FC<{
  text: string;
  reachedChapter?: number;
  className?: string;
  /** 이 나라의 문서 안이라면, 같은 문서에 이미 적힌 그 나라의 말에는 풀이를 달지 않는다 */
  skipNationId?: string;
}> = ({ text, className = '', skipNationId }) => {
  // 어느 말에 풀이를 달지는 펼친 장으로 정한다 (reachedChapter 는 예전 호출과의 호환용으로만 남김)
  const access = useAccess();
  const [open, setOpen] = useState<TermPopover | null>(null);

  // 스크롤하거나 창 크기가 바뀌면 팝오버를 닫는다 (화면 좌표가 어긋나므로)
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(null);
    window.addEventListener('scroll', close, { passive: true, capture: true });
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const visibleTerms = HOVER_TERMS.filter(
    (t) => canSee(access, t) && (!skipNationId || t.nationId !== skipNationId)
  );
  const sortedTerms = [...visibleTerms].sort((a, b) => b.term.length - a.term.length);
  if (sortedTerms.length === 0) return <span className={className}>{text}</span>;

  const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(${sortedTerms.map((t) => escape(t.term)).join('|')})`, 'g');
  const parts = text.split(pattern);

  const show = (key: string, term: TermPopover['term'], el: HTMLElement) =>
    setOpen({ key, term, rect: el.getBoundingClientRect() });

  let popover: React.ReactNode = null;
  if (open && typeof document !== 'undefined') {
    const vw = window.innerWidth;
    const width = Math.min(POPOVER_WIDTH, vw - 24);
    const left = Math.max(12, Math.min(open.rect.left + open.rect.width / 2 - width / 2, vw - width - 12));
    // 위쪽 공간이 모자라면 단어 아래에 띄운다
    const placeAbove = open.rect.top > 170;
    popover = createPortal(
      <span
        id="term-popover"
        role="tooltip"
        className="term-popover double-rule-gold"
        style={{
          left,
          width,
          ...(placeAbove
            ? { bottom: window.innerHeight - open.rect.top + 8 }
            : { top: open.rect.bottom + 8 }),
        }}
      >
        <span className="flex items-center justify-between gap-3 pb-1 mb-1 border-b border-[var(--rule-outer)]">
          <strong className="font-bold text-[var(--astro-gold)]">{open.term.term}</strong>
          <span className="text-[11px] text-[var(--text-dim)]">{open.term.category}</span>
        </span>
        <span className="block text-[var(--text-starlight)]">
          {withChapterNotes(access, open.term.definition, open.term.notes)}
        </span>
      </span>,
      document.body
    );
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const matched = visibleTerms.find((g) => g.term === part);
        if (!matched) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const key = `${matched.term}-${idx}`;
        const isOpen = open?.key === key;
        return (
          <span
            key={idx}
            tabIndex={0}
            className="term-mark"
            aria-describedby={isOpen ? 'term-popover' : undefined}
            onMouseEnter={(e) => show(key, matched, e.currentTarget)}
            onMouseLeave={() => setOpen(null)}
            onFocus={(e) => show(key, matched, e.currentTarget)}
            onBlur={() => setOpen(null)}
            onClick={(e) => (isOpen ? setOpen(null) : show(key, matched, e.currentTarget))}
          >
            {part}
          </span>
        );
      })}
      {popover}
    </span>
  );
};
