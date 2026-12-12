import React, { useCallback, useEffect, useRef } from 'react';

/**
 * 지도 보기 창: 손가락으로 끌어 옮기고, 두 손가락으로 벌려 확대한다.
 * - 화면 크기가 바뀔 때마다 SVG viewBox 를 다시 계산해, 창 비율 그대로 지도를 채운다.
 * - 움직이는 동안에는 React 상태를 바꾸지 않고 viewBox 속성만 직접 고친다 (큰 지도를 매번 다시 그리지 않도록).
 * - 끌었을 때는 손을 뗄 때의 클릭을 막아, 나라 표식이 잘못 눌리지 않게 한다.
 */
type View = { cx: number; cy: number; w: number };

export function useMapViewport(mapWidth: number, mapHeight: number, active: boolean, minViewWidth = 120) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const view = useRef<View>({ cx: mapWidth / 2, cy: mapHeight / 2, w: mapWidth });
  const size = useRef({ w: 1, h: 1 });
  const anim = useRef<number | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, sx: 0, sy: 0, lastTap: 0, tapX: 0, tapY: 0, pinchDist: 0, midX: 0, midY: 0 });

  const aspect = () => size.current.h / size.current.w;
  /** 지도 전체가 들어오는 가장 넓은 보기 너비 */
  const fitWidth = useCallback(() => Math.max(mapWidth, mapHeight / aspect()), [mapWidth, mapHeight]);

  const clamp = useCallback(
    (v: View): View => {
      const w = Math.min(fitWidth(), Math.max(minViewWidth, v.w));
      const h = w * aspect();
      const cx = w >= mapWidth ? mapWidth / 2 : Math.min(mapWidth - w / 2, Math.max(w / 2, v.cx));
      const cy = h >= mapHeight ? mapHeight / 2 : Math.min(mapHeight - h / 2, Math.max(h / 2, v.cy));
      return { cx, cy, w };
    },
    [fitWidth, mapWidth, mapHeight, minViewWidth]
  );

  const apply = useCallback(
    (v: View) => {
      const c = clamp(v);
      view.current = c;
      const h = c.w * aspect();
      svgRef.current?.setAttribute(
        'viewBox',
        `${(c.cx - c.w / 2).toFixed(2)} ${(c.cy - h / 2).toFixed(2)} ${c.w.toFixed(2)} ${h.toFixed(2)}`
      );
    },
    [clamp]
  );

  const stopAnim = () => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  };

  const animateTo = useCallback(
    (target: View, ms = 380) => {
      stopAnim();
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const from = { ...view.current };
      const to = clamp(target);
      if (reduce) {
        apply(to);
        return;
      }
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = 1 - Math.pow(1 - t, 3);
        apply({
          cx: from.cx + (to.cx - from.cx) * e,
          cy: from.cy + (to.cy - from.cy) * e,
          w: from.w + (to.w - from.w) * e,
        });
        anim.current = t < 1 ? requestAnimationFrame(step) : null;
      };
      anim.current = requestAnimationFrame(step);
    },
    [apply, clamp]
  );

  /** 화면 좌표 → 지도 좌표 */
  const toMap = (clientX: number, clientY: number) => {
    const r = frameRef.current!.getBoundingClientRect();
    const v = view.current;
    const h = v.w * aspect();
    return {
      x: v.cx - v.w / 2 + ((clientX - r.left) / r.width) * v.w,
      y: v.cy - h / 2 + ((clientY - r.top) / r.height) * h,
    };
  };

  /** 화면의 한 점을 붙잡은 채로 확대·축소 (factor < 1 이면 확대) */
  const zoomAround = (clientX: number, clientY: number, factor: number, animate: boolean) => {
    const r = frameRef.current!.getBoundingClientRect();
    const p = toMap(clientX, clientY);
    const w = Math.min(fitWidth(), Math.max(minViewWidth, view.current.w * factor));
    const h = w * aspect();
    const target = {
      w,
      cx: p.x - ((clientX - r.left) / r.width - 0.5) * w,
      cy: p.y - ((clientY - r.top) / r.height - 0.5) * h,
    };
    if (animate) animateTo(target, 260);
    else apply(target);
  };

  const zoomBy = useCallback(
    (factor: number) => {
      const r = frameRef.current?.getBoundingClientRect();
      if (!r) return;
      zoomAround(r.left + r.width / 2, r.top + r.height / 2, factor, true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [animateTo, apply, fitWidth]
  );

  const fit = useCallback(() => animateTo({ cx: mapWidth / 2, cy: mapHeight / 2, w: fitWidth() }), [animateTo, fitWidth, mapWidth, mapHeight]);

  /** 한 점을 가운데로. w 를 주면 그 너비까지 확대 (이미 더 확대돼 있으면 그대로) */
  const focusOn = useCallback(
    (x: number, y: number, opts: { maxWidth?: number; onlyIfHidden?: boolean; instant?: boolean } = {}) => {
      const v = view.current;
      const h = v.w * aspect();
      if (opts.onlyIfHidden) {
        const inside = Math.abs(x - v.cx) < v.w * 0.36 && Math.abs(y - v.cy) < h * 0.36;
        if (inside && (!opts.maxWidth || v.w <= opts.maxWidth)) return;
      }
      const w = opts.maxWidth ? Math.min(v.w, opts.maxWidth) : v.w;
      if (opts.instant) apply({ cx: x, cy: y, w });
      else animateTo({ cx: x, cy: y, w });
    },
    [animateTo, apply]
  );

  // 창 크기를 재고, 바뀌면 같은 자리를 같은 비율로 다시 맞춘다
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const wasFit = view.current.w >= fitWidth() - 0.5;
      size.current = { w: r.width, h: r.height };
      apply(wasFit ? { ...view.current, w: fitWidth() } : view.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply, fitWidth, active]);

  // 트랙패드 핀치(ctrl + 휠)로 확대·축소. 그냥 휠은 페이지 스크롤에 맡긴다.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      stopAnim();
      zoomAround(e.clientX, e.clientY, Math.exp(e.deltaY * 0.01), false);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apply, fitWidth, active]);

  useEffect(() => () => stopAnim(), []);

  const twoPointer = () => {
    const [a, b] = Array.from(pointers.current.values());
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2 };
  };

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if ((e.target as Element).closest?.('[data-map-control]')) return;
      stopAnim();
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gesture.current;
      if (pointers.current.size === 1) {
        g.moved = false;
        g.sx = e.clientX;
        g.sy = e.clientY;
      } else if (pointers.current.size === 2) {
        const t = twoPointer();
        g.pinchDist = t.dist;
        g.midX = t.midX;
        g.midY = t.midY;
        g.moved = true;
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gesture.current;
      const r = frameRef.current!.getBoundingClientRect();
      if (pointers.current.size === 1) {
        if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 6) g.moved = true;
        if (!g.moved) return;
        const v = view.current;
        apply({
          w: v.w,
          cx: v.cx - ((e.clientX - prev.x) / r.width) * v.w,
          cy: v.cy - ((e.clientY - prev.y) / r.height) * v.w * aspect(),
        });
      } else if (pointers.current.size === 2 && g.pinchDist > 0) {
        const t = twoPointer();
        // 앞 프레임의 가운데 점이 새 가운데 점에 오도록 확대와 이동을 함께 한다
        const p = toMap(g.midX, g.midY);
        const w = Math.min(fitWidth(), Math.max(minViewWidth, view.current.w * (g.pinchDist / t.dist)));
        const h = w * aspect();
        apply({
          w,
          cx: p.x - ((t.midX - r.left) / r.width - 0.5) * w,
          cy: p.y - ((t.midY - r.top) / r.height - 0.5) * h,
        });
        g.pinchDist = t.dist;
        g.midX = t.midX;
        g.midY = t.midY;
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.delete(e.pointerId);
      const g = gesture.current;
      if (pointers.current.size < 2) g.pinchDist = 0;
      if (pointers.current.size === 0 && !g.moved && e.pointerType !== 'mouse') {
        // 두 번 톡톡 누르면 그 자리를 두 배로 확대
        const now = performance.now();
        if (now - g.lastTap < 320 && Math.hypot(e.clientX - g.tapX, e.clientY - g.tapY) < 28) {
          zoomAround(e.clientX, e.clientY, 0.5, true);
          g.lastTap = 0;
        } else {
          g.lastTap = now;
          g.tapX = e.clientX;
          g.tapY = e.clientY;
        }
      }
    },
    onPointerCancel: (e: React.PointerEvent) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) gesture.current.pinchDist = 0;
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') pointers.current.delete(e.pointerId);
    },
    // 끌어서 옮긴 뒤에는 손을 뗄 때의 클릭을 무시한다
    onClickCapture: (e: React.MouseEvent) => {
      if ((e.target as Element).closest?.('[data-map-control]')) return;
      if (gesture.current.moved) {
        e.stopPropagation();
        e.preventDefault();
        gesture.current.moved = false;
      }
    },
  };

  return { frameRef, svgRef, handlers, zoomBy, fit, focusOn, fitWidth, view };
}
