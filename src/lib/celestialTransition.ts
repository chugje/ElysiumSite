import { flushSync } from 'react-dom';

/**
 * 천구 전환 (Celestial Transition)
 * - 브라우저의 View Transitions API로 화면 전환을 연출한다.
 * - main / chapter: 누른 지점에서 새 화면이 원형(천구 고리)으로 열린다.
 * - sub: 하위 탭이 진행 방향으로 미끄러지며 바뀐다.
 * - 지원하지 않는 브라우저나 '동작 줄이기' 설정에서는 즉시 바꾸고, 각 화면의 CSS 진입 애니메이션이 대신한다.
 */

export type CelestialTransitionKind = 'main' | 'sub' | 'chapter';

export type Point = { x: number; y: number };

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
};

const IRIS_DURATION_MS = 760;
const IRIS_EASING = 'cubic-bezier(0.7, 0, 0.2, 1)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 이 브라우저에서 View Transitions 연출을 쓸 수 있는지 (동작 줄이기 설정이면 false) */
export function canUseViewTransitions(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    typeof (document as DocumentWithViewTransition).startViewTransition === 'function' &&
    !prefersReducedMotion()
  );
}

/** 마지막으로 누른 위치 (자식 컴포넌트가 원점 없이 전환을 요청할 때 쓴다) */
let lastPointer: { point: Point; at: number } | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (e) => {
      lastPointer = { point: { x: e.clientX, y: e.clientY }, at: performance.now() };
    },
    { capture: true, passive: true }
  );
}

/** 최근 0.8초 안에 누른 위치, 없으면 화면 위쪽 가운데 */
export function resolveOrigin(origin?: Point): Point {
  if (origin) return origin;
  if (lastPointer && performance.now() - lastPointer.at < 800) return lastPointer.point;
  return { x: window.innerWidth / 2, y: Math.min(120, window.innerHeight / 4) };
}

/** 원점에서 화면 네 모서리 중 가장 먼 곳까지의 거리 = 고리가 화면을 다 덮는 반지름 */
export function revealRadius(origin: Point): number {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dx = Math.max(origin.x, w - origin.x);
  const dy = Math.max(origin.y, h - origin.y);
  return Math.ceil(Math.hypot(dx, dy)) + 24;
}

let running = 0;

export function runCelestialTransition(
  update: () => void,
  options: {
    kind: CelestialTransitionKind;
    dir?: 1 | -1;
    origin?: Point;
    /** main / chapter 전환에서 원형으로 열릴 새 화면 요소 */
    target?: () => HTMLElement | null;
  }
): boolean {
  const doc = document as DocumentWithViewTransition;
  if (!canUseViewTransitions() || !doc.startViewTransition) {
    update();
    return false;
  }

  const root = document.documentElement;
  root.dataset.vt = options.kind;
  root.dataset.vtDir = options.dir === -1 ? 'back' : 'forward';
  running += 1;

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(() => {
      flushSync(update);
    });
  } catch {
    running -= 1;
    delete root.dataset.vt;
    delete root.dataset.vtDir;
    update();
    return false;
  }

  if ((options.kind === 'main' || options.kind === 'chapter') && options.target) {
    const origin = resolveOrigin(options.origin);
    const radius = revealRadius(origin);
    transition.ready
      .then(() => {
        const el = options.target?.();
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = origin.x - rect.left;
        const cy = origin.y - rect.top;
        root.animate(
          {
            clipPath: [
              `circle(0px at ${cx}px ${cy}px)`,
              `circle(${radius}px at ${cx}px ${cy}px)`,
            ],
          },
          {
            duration: IRIS_DURATION_MS,
            easing: IRIS_EASING,
            fill: 'both',
            pseudoElement: '::view-transition-new(folio)',
          }
        );
      })
      .catch(() => {
        // 전환이 건너뛰어진 경우 (연속 클릭 등) 무시
      });
  }

  transition.finished
    .catch(() => {})
    .finally(() => {
      running -= 1;
      if (running <= 0) {
        running = 0;
        delete root.dataset.vt;
        delete root.dataset.vtDir;
      }
    });

  return true;
}
