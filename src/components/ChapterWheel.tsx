import React, { useEffect, useRef, useState } from 'react';
import { ChapterData } from '../data/elysiumData';
import { chapterState, useAccess } from '../lib/access';

/* =========================================================
   장 선택 휠 (Chapter Wheel)
   - 데스크톱(lg 이상): 화면 왼쪽 밖에 중심을 둔 커다란 원판의 가장자리를 따라
     모든 장(제1장~종장)이 호를 그리며 늘어선다. 고른 장은 원판 밖으로 튀어나와
     빛줄기로 오른쪽 표지와 이어진다.
   - 그보다 좁은 화면(휴대폰·태블릿): 화면 왼쪽 가장자리에 걸친 원판이 돌아가는 다이얼.
     고른 장이 언제나 가운데로 돌아오고, 위아래로 밀거나 줄을 눌러 장을 바꾼다.
   - 펼친 장만 고를 수 있다. 펼치지 않은 앞선 장(예: 제2장으로 들어온 사람의 제1장)을 누르면
     펼치기 확인 창이 뜨고, 아직 닿지 않은 장을 누르면 안내가 뜬다.
   ========================================================= */

interface ChapterWheelProps {
  chapters: ChapterData[];
  focusChapter: number;
  onSelect: (chNum: number) => void;
  /** 펼치지 않은 앞선 장을 눌렀을 때 */
  onEnter: (ch: ChapterData) => void;
  onLocked: (ch: ChapterData) => void;
}

// 원판 기하 (px)
const PITCH = 64; // 행 간격
const RADIUS = 440; // 원판 반지름 (9행이 호 안에 들어오도록)
const APEX = 92; // 호의 가장 바깥(가운데 행)에서 행이 시작하는 x
const GAP = 22; // 원판 테두리와 행 사이 간격
const BULGE = 22; // 고른 장이 바깥으로 더 튀어나오는 거리

/**
 * k: 휠 열이 좁을수록(노트북 폭) 원판을 가로로 눌러 호의 휘어짐을 줄인다 (0.5~1).
 * 원판은 가로 반지름 k·R, 세로 반지름 R 인 타원이 되고, 행 들여쓰기도 같은 비율로 줄어
 * 장 이름이 잘리지 않는다.
 */
const rowGeometry = (index: number, count: number, k: number) => {
  const dy = (index - (count - 1) / 2) * PITCH;
  const theta = Math.asin(Math.max(-0.98, Math.min(0.98, dy / RADIUS)));
  const recede = k * RADIUS * (1 - Math.cos(theta));
  return { dy, theta, x: k * APEX - recede };
};

// 휴대폰 다이얼 기하 (px, 도)
const DIAL_R = 230; // 원판 반지름
const DIAL_EDGE = 70; // 다이얼 상자 왼쪽에서 원판 오른쪽 끝까지
const DIAL_GAP = 16; // 원판 테두리와 줄 사이
const DIAL_STEP = 13.5; // 이웃한 장 사이 각도
const DIAL_PITCH = 56; // 손가락으로 이만큼 밀면 한 장
const DIAL_HEIGHT = 356; // 다이얼 상자 높이

const endingStars = (ch: ChapterData, reached: boolean) =>
  ch.endings.map((end) => (end.unlocked && reached ? '✦' : '✧')).join('');

export const ChapterWheel: React.FC<ChapterWheelProps> = ({
  chapters,
  focusChapter,
  onSelect,
  onEnter,
  onLocked,
}) => {
  const access = useAccess();
  const count = chapters.length;
  const stateOf = (ch: ChapterData) => chapterState(access, ch.num);
  const height = count * PITCH;

  // 휠 열 너비에 맞춰 호의 깊이를 정한다 (380px 이상이면 그대로, 300px 근처면 절반)
  const wheelRef = useRef<HTMLElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = wheelRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (w > 0) setK(Math.round(Math.max(0.5, Math.min(1, (w - 290) / 90)) * 100) / 100);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rx = k * RADIUS;
  const cx = k * APEX - GAP - rx;
  const cy = height / 2;
  const onDisc = (theta: number, dr: number) => ({
    x: cx + Math.cos(theta) * (rx + dr),
    y: cy + Math.sin(theta) * (RADIUS + dr),
  });

  // ---------- 휴대폰 다이얼: 손가락으로 돌리기 ----------
  const focusIdx = Math.max(0, chapters.findIndex((c) => c.num === focusChapter));
  // 다이얼은 펼친 장 사이에서만 돈다 (펼친 장이 띄엄띄엄이면 가장 가까운 펼친 장에 멈춘다)
  const openIdx = chapters.flatMap((c, i) => (stateOf(c) === 'open' ? [i] : []));
  const minIdx = openIdx.length ? openIdx[0] : 0;
  const maxIdx = openIdx.length ? openIdx[openIdx.length - 1] : 0;
  const snapOpen = (pos: number) =>
    openIdx.length
      ? openIdx.reduce((best, i) => (Math.abs(i - pos) < Math.abs(best - pos) ? i : best), openIdx[0])
      : focusIdx;
  const [drag, setDrag] = useState<number | null>(null); // 끄는 동안의 (실수) 장 위치
  const dragRef = useRef<{ startY: number; startIdx: number; moved: boolean; lastStep: number } | null>(
    null
  );
  const suppressClick = useRef(false);

  // 끄는 동안에는 손가락을 그대로 따라가고, 범위를 넘으면 고무줄처럼 버틴다
  const dialPos = drag ?? focusIdx;
  const rubber = (v: number) =>
    v < minIdx ? minIdx + (v - minIdx) * 0.3 : v > maxIdx ? maxIdx + (v - maxIdx) * 0.3 : v;

  const onDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = { startY: e.clientY, startIdx: focusIdx, moved: false, lastStep: focusIdx };
  };
  const onDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dy) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    const pos = rubber(d.startIdx - dy / DIAL_PITCH);
    setDrag(pos);
    // 한 장을 넘길 때마다 아주 짧은 진동 (지원하는 기기만)
    const step = snapOpen(Math.max(minIdx, Math.min(maxIdx, pos)));
    if (step !== d.lastStep) {
      d.lastStep = step;
      navigator.vibrate?.(6);
    }
  };
  const onDialPointerEnd = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    if (d.moved) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 0);
      const target = snapOpen(Math.max(minIdx, Math.min(maxIdx, drag ?? d.startIdx)));
      setDrag(null);
      if (target !== focusIdx) onSelect(chapters[target].num);
    }
  };

  const onDialKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const dir = e.key === 'ArrowDown' ? 1 : -1;
    const next = dir > 0 ? openIdx.find((i) => i > focusIdx) : [...openIdx].reverse().find((i) => i < focusIdx);
    if (next !== undefined && next !== focusIdx) onSelect(chapters[next].num);
  };

  const handlePick = (ch: ChapterData) => {
    const state = stateOf(ch);
    if (state === 'open') onSelect(ch.num);
    else if (state === 'enterable') onEnter(ch);
    else onLocked(ch);
  };
  const metaFor = (ch: ChapterData) => {
    const state = stateOf(ch);
    if (state === 'locked') return '아직 닿지 않은 장';
    if (state === 'enterable') return '아직 펼치지 않은 장 · 눌러서 펼치기';
    return null;
  };

  return (
    <>
      {/* ---------- 데스크톱: 원판 휠 ---------- */}
      <nav
        ref={wheelRef}
        aria-label="장 선택"
        className="chapter-wheel hidden lg:block"
        style={{ height }}
      >
        <svg
          className="chapter-wheel-disc"
          width="100%"
          height={height}
          aria-hidden="true"
          overflow="visible"
        >
          <defs>
            <radialGradient
              id="wheel-disc-fill"
              cx={cx}
              cy={cy}
              r={RADIUS}
              gradientUnits="userSpaceOnUse"
              gradientTransform={`translate(${cx} ${cy}) scale(${k} 1) translate(${-cx} ${-cy})`}
            >
              <stop offset="0.55" stopColor="rgba(120, 159, 182, 0)" />
              <stop offset="0.93" stopColor="rgba(120, 159, 182, 0.08)" />
              <stop offset="1" stopColor="rgba(163, 200, 216, 0.14)" />
            </radialGradient>
          </defs>
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={RADIUS}
            fill="url(#wheel-disc-fill)"
            stroke="rgba(163, 200, 216, 0.45)"
            strokeWidth="1"
          />
          <g className="chapter-wheel-ring" style={{ transformOrigin: `${cx}px ${cy}px` }}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx - 16}
              ry={RADIUS - 16}
              fill="none"
              stroke="rgba(163, 200, 216, 0.22)"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
          </g>
          {chapters.map((ch, i) => {
            const { theta } = rowGeometry(i, count, k);
            const active = ch.num === focusChapter;
            const p1 = onDisc(theta, -9);
            const p2 = onDisc(theta, active ? 14 : 5);
            const pip = onDisc(theta, 0);
            return (
              <g key={ch.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={active ? ch.colorHex : 'rgba(163, 200, 216, 0.5)'}
                  strokeWidth={active ? 2 : 1}
                />
                {active && (
                  <circle
                    className="chapter-wheel-pip"
                    cx={pip.x}
                    cy={pip.y}
                    r="4.5"
                    fill={ch.colorHex}
                    style={{ filter: `drop-shadow(0 0 6px ${ch.colorHex})` }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        <ol className="relative">
          {chapters.map((ch, i) => {
            const { x } = rowGeometry(i, count, k);
            const active = ch.num === focusChapter;
            const locked = stateOf(ch) !== 'open';
            const meta = metaFor(ch);
            const offset = x + (active ? BULGE * k : 0);
            return (
              <li key={ch.id} style={{ height: PITCH }} className="flex items-center">
                <button
                  type="button"
                  onClick={() => handlePick(ch)}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${ch.labelKo} ${ch.title}${meta ? ` (${meta})` : ''}`}
                  data-active={active ? 'true' : 'false'}
                  data-locked={locked ? 'true' : 'false'}
                  data-enterable={stateOf(ch) === 'enterable' ? 'true' : 'false'}
                  className="wheel-row"
                  style={
                    {
                      '--wx': `${offset}px`,
                      '--track-color': ch.colorHex,
                      animationDelay: `${Math.abs(ch.num - focusChapter) * 45}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span className="wheel-no">{String(ch.num).padStart(2, '0')}</span>
                  <span className="min-w-0 flex flex-col">
                    <span className="flex items-baseline gap-2 min-w-0">
                      <span className="wheel-roman" style={{ color: ch.colorHex }}>
                        {ch.roman}
                      </span>
                      <span className="wheel-title truncate">{ch.title}</span>
                    </span>
                    <span className="wheel-meta truncate">
                      {meta ?? (
                        <>
                          <span style={{ color: ch.colorHex }}>{endingStars(ch, true)}</span>
                          <span className="ml-2">{ch.productionStatus}</span>
                        </>
                      )}
                    </span>
                  </span>
                  {active && <span className="wheel-beam" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* ---------- 좁은 화면: 돌아가는 원판 다이얼 ---------- */}
      <div className="chapter-dial lg:hidden" onKeyDown={onDialKeyDown}>
        <div
          className={`chapter-dial-stage ${drag !== null ? 'is-dragging' : ''}`}
          style={
            {
              height: DIAL_HEIGHT,
              '--dial-rot': `${-dialPos * DIAL_STEP}deg`,
              '--dial-cx': `${DIAL_EDGE - DIAL_R}px`,
              '--dial-cy': `${DIAL_HEIGHT / 2}px`,
              '--dial-r': `${DIAL_R}px`,
              '--focus-color': chapters[focusIdx]?.colorHex,
            } as React.CSSProperties
          }
          onPointerDown={onDialPointerDown}
          onPointerMove={onDialPointerMove}
          onPointerUp={onDialPointerEnd}
          onPointerCancel={onDialPointerEnd}
        >
          {/* 원판: 화면 왼쪽 밖에 중심을 둔 큰 원. 눈금 고리는 장과 함께 돈다 */}
          <div className="chapter-dial-disc" aria-hidden="true">
            <span className="chapter-dial-disc-face" />
            <span className="chapter-dial-rotor">
              <svg
                className="chapter-dial-ring"
                width={DIAL_R * 2}
                height={DIAL_R * 2}
                viewBox={`${-DIAL_R} ${-DIAL_R} ${DIAL_R * 2} ${DIAL_R * 2}`}
                overflow="visible"
              >
                <circle r={DIAL_R - 14} fill="none" stroke="rgba(163, 200, 216, 0.24)" strokeDasharray="2 7" />
                <circle r={DIAL_R - 40} fill="none" stroke="rgba(163, 200, 216, 0.1)" />
                {chapters.map((ch, i) => {
                  const a = (i * DIAL_STEP * Math.PI) / 180;
                  const active = i === focusIdx && drag === null;
                  const r1 = DIAL_R - 10;
                  const r2 = DIAL_R + (active ? 14 : 5);
                  return (
                    <line
                      key={ch.id}
                      x1={Math.cos(a) * r1}
                      y1={Math.sin(a) * r1}
                      x2={Math.cos(a) * r2}
                      y2={Math.sin(a) * r2}
                      stroke={active ? ch.colorHex : 'rgba(163, 200, 216, 0.5)'}
                      strokeWidth={active ? 2 : 1}
                    />
                  );
                })}
                {/* 장 사이 잔눈금 */}
                {Array.from({ length: 72 }, (_, t) => {
                  const a = (t * 5 * Math.PI) / 180;
                  return (
                    <line
                      key={`t-${t}`}
                      x1={Math.cos(a) * (DIAL_R - 4)}
                      y1={Math.sin(a) * (DIAL_R - 4)}
                      x2={Math.cos(a) * DIAL_R}
                      y2={Math.sin(a) * DIAL_R}
                      stroke="rgba(163, 200, 216, 0.28)"
                      strokeWidth="0.8"
                    />
                  );
                })}
              </svg>
            </span>
            {/* 가운데 선택 자리의 빛점 (돌지 않는다) */}
            <span className="chapter-dial-pip" />
          </div>

          {/* 장 줄: 원판 테두리를 따라 늘어서고, 원판과 함께 돌면서도 글자는 똑바로 선다 */}
          <ol aria-label="장 선택" className="chapter-dial-rotor chapter-dial-rows">
            {chapters.map((ch, i) => {
              const active = i === focusIdx;
              const locked = stateOf(ch) !== 'open';
              const meta = metaFor(ch);
              const dist = Math.abs(i - dialPos);
              const opacity = dist <= 2 ? 1 - dist * 0.16 : Math.max(0, 0.68 - (dist - 2) * 0.55);
              return (
                <li
                  key={ch.id}
                  className="chapter-dial-slot"
                  style={
                    {
                      '--slot-angle': `${i * DIAL_STEP}deg`,
                      '--slot-r': `${DIAL_R + DIAL_GAP}px`,
                      opacity,
                      visibility: opacity <= 0.02 ? 'hidden' : undefined,
                    } as React.CSSProperties
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (suppressClick.current) return;
                      handlePick(ch);
                    }}
                    tabIndex={active ? 0 : -1}
                    aria-current={active ? 'true' : undefined}
                    aria-label={`${ch.labelKo} ${ch.title}${meta ? ` (${meta})` : ''}`}
                    data-active={active && drag === null ? 'true' : 'false'}
                    data-locked={locked ? 'true' : 'false'}
                    data-enterable={stateOf(ch) === 'enterable' ? 'true' : 'false'}
                    className="dial-row"
                    style={{ '--track-color': ch.colorHex } as React.CSSProperties}
                  >
                    <span className="wheel-no">{String(ch.num).padStart(2, '0')}</span>
                    <span className="min-w-0 flex flex-col">
                      <span className="flex items-baseline gap-2 min-w-0">
                        <span className="wheel-roman" style={{ color: ch.colorHex }}>
                          {ch.roman}
                        </span>
                        <span className="wheel-title truncate">{ch.title}</span>
                      </span>
                      <span className="wheel-meta truncate">
                        {meta ?? (
                          <>
                            <span style={{ color: ch.colorHex }}>{endingStars(ch, true)}</span>
                            <span className="ml-2">{ch.productionStatus}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* 가운데 선택 틀 (돌지 않는 조준선) */}
          <span className="chapter-dial-frame" aria-hidden="true" />
        </div>
      </div>
    </>
  );
};
