import { useLayoutEffect, useRef, useState } from 'react';

export type IndicatorBox = {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
};

/**
 * 탭 줄 아래를 미끄러져 따라가는 금빛 표시줄의 위치를 잰다.
 * - 컨테이너는 position: relative 여야 하고, 각 탭 버튼에 data-tab-key 를 단다.
 * - activeKey 가 없거나 해당 탭이 없으면 표시줄을 숨긴다.
 */
export function useSlidingIndicator<T extends HTMLElement>(activeKey: string | null) {
  const containerRef = useRef<T>(null);
  const [box, setBox] = useState<IndicatorBox>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const tab = activeKey
        ? Array.from(container.querySelectorAll<HTMLElement>('[data-tab-key]')).find(
            (el) => el.dataset.tabKey === activeKey
          )
        : undefined;
      if (!tab) {
        setBox((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const next = {
        left: tab.offsetLeft,
        top: tab.offsetTop,
        width: tab.offsetWidth,
        height: tab.offsetHeight,
        visible: true,
      };
      setBox((prev) =>
        prev.left === next.left &&
        prev.top === next.top &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.visible
          ? prev
          : next
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    container.querySelectorAll('[data-tab-key]').forEach((el) => observer.observe(el));
    document.fonts?.ready.then(measure).catch(() => {});
    return () => observer.disconnect();
  }, [activeKey]);

  return { containerRef, box };
}
