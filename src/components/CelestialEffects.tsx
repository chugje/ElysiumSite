import React, { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/celestialTransition';
import type { IndicatorBox } from '../lib/useSlidingIndicator';

/* =========================================================
   1. 살아 있는 천구 (Lucent Night Sky Canvas)
   - 별은 화면 가장자리에 몰려 있고 본문 뒤는 거의 비워 둔다.
   - 초점이 흐려진 조명 같은 빛망울(보케)이 천천히 떠오른다.
   - 별 하나가 유리잔에 맺힌 빛처럼 잠깐 반짝 번쩍인다.
   - 몇 개만 천천히 반짝이고, 가끔 가장자리로 시안빛 유성이 흐른다.
   - 마우스와 스크롤에 따라 별이 깊이별로 살짝 움직인다(시차).
   - turn 값이 바뀌면(화면·장 전환) 하늘 전체가 천구의 극을 중심으로 조금 돈다.
   - '동작 줄이기' 설정이면 정지된 별만 그린다.
   ========================================================= */

type Star = {
  x: number;
  y: number;
  r: number;
  depth: number;
  alpha: number;
  color: string;
  twinkle: number; // 0이면 반짝이지 않음, 아니면 주기(ms)
  phase: number;
  sparkle: boolean;
};

type Orb = {
  x: number; // 0..1 화면 비율
  y: number; // 0..1 화면 비율
  r: number;
  alpha: number;
  sprite: number;
  speed: number; // 초당 위로 떠오르는 화면 비율
  sway: number;
  phase: number;
};

type Glint = {
  star: number;
  born: number;
  life: number;
};

type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
};

const STARLIGHT = '225, 232, 240';
const CYAN = '163, 200, 216';
const SKY = '120, 159, 182';
const LILAC = '166, 154, 196';

// 빛망울용 부드러운 원형 스프라이트 (한 번만 그려 두고 확대해서 찍는다)
const ORB_COLORS = [CYAN, SKY, LILAC, STARLIGHT];
const makeOrbSprite = (rgb: string) => {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb}, 0.9)`);
  grad.addColorStop(0.45, `rgba(${rgb}, 0.5)`);
  grad.addColorStop(0.8, `rgba(${rgb}, 0.12)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  // 렌즈 보케처럼 가장자리에 얇은 고리
  g.strokeStyle = `rgba(${rgb}, 0.35)`;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
  g.stroke();
  return c;
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const CelestialStarfield: React.FC<{ turn: number }> = ({ turn }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const turnRef = useRef(turn);

  useEffect(() => {
    turnRef.current = turn;
  }, [turn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let links: Array<[number, number]> = [];
    let raf = 0;

    // 시차·회전 상태 (부드럽게 따라가는 값)
    let pointerX = 0;
    let pointerY = 0;
    let curX = 0;
    let curY = 0;
    let rot = 0;
    let meteor: Meteor | null = null;
    let nextMeteorAt = performance.now() + 3500 + Math.random() * 5000;
    let orbs: Orb[] = [];
    let glints: Glint[] = [];
    let nextGlintAt = performance.now() + 900;
    let lastNow = performance.now();
    const sprites = ORB_COLORS.map(makeOrbSprite);

    const seed = () => {
      const area = w * h;
      const count = Math.round(Math.min(720, Math.max(260, area / 5200)));
      stars = [];
      for (let i = 0; i < count; i++) {
        const tier = Math.random();
        const r = tier < 0.62 ? 0.6 : tier < 0.9 ? 1.0 : 1.5;
        const hue = Math.random();
        stars.push({
          // 회전·스크롤로 화면 밖 별이 들어오도록 화면보다 넓게 뿌린다
          x: -0.35 * w + Math.random() * 1.7 * w,
          y: -0.3 * h + Math.random() * 1.6 * h,
          r,
          depth: 0.25 + Math.random() * 0.75,
          alpha: 0.35 + Math.random() * 0.6,
          color: hue < 0.74 ? STARLIGHT : hue < 0.92 ? CYAN : LILAC,
          twinkle: Math.random() < 0.08 ? 3800 + Math.random() * 2600 : 0,
          phase: Math.random() * Math.PI * 2,
          sparkle: r === 1.5 && Math.random() < 0.35,
        });
      }
      // 빛망울: 화면 크기에 비례해 10~18개
      const orbCount = Math.round(Math.min(18, Math.max(10, w / 110)));
      orbs = Array.from({ length: orbCount }, () => {
        const side = Math.random();
        // 대부분 가장자리, 일부만 가운데 쪽으로
        const x =
          side < 0.42
            ? Math.random() * 0.24
            : side < 0.84
              ? 0.76 + Math.random() * 0.24
              : 0.25 + Math.random() * 0.5;
        return {
          x,
          y: Math.random(),
          r: 18 + Math.pow(Math.random(), 1.6) * 80,
          alpha: 0.05 + Math.random() * 0.11,
          sprite: Math.floor(Math.random() * sprites.length),
          speed: 0.004 + Math.random() * 0.012,
          sway: 6 + Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
        };
      });
      glints = [];

      // 가까운 밝은 별끼리 옅은 별자리 선 몇 줄
      links = [];
      const bright = stars
        .map((s, i) => ({ s, i }))
        .filter(({ s }) => s.r >= 1.0)
        .slice(0, 160);
      for (let k = 0; k < bright.length && links.length < 16; k++) {
        const a = bright[k];
        for (let m = k + 1; m < bright.length; m++) {
          const b = bright[m];
          const d = Math.hypot(a.s.x - b.s.x, a.s.y - b.s.y);
          if (d > 50 && d < 120) {
            links.push([a.i, b.i]);
            break;
          }
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduce) draw(performance.now());
    };

    // 화면 가로 위치에 따른 밝기: 가장자리 1, 본문 뒤 거의 0
    const edgeWeight = (sx: number) => {
      const ex = Math.abs(sx - w / 2) / (w / 2);
      return 0.05 + 0.95 * smoothstep(0.6, 0.97, ex);
    };

    const project = (s: Star, cos: number, sin: number, scrollY: number) => {
      // 천구의 극(화면 위쪽 멀리)을 중심으로 회전
      const px = w / 2;
      const py = -h * 1.5;
      const dx = s.x - px;
      const dy = s.y - py;
      let x = px + dx * cos - dy * sin;
      let y = py + dx * sin + dy * cos;
      // 마우스·스크롤 시차
      x += curX * 14 * s.depth;
      y += curY * 10 * s.depth - scrollY * 0.05 * s.depth;
      // 세로로 감싸 돌기
      const span = h * 1.6;
      y = ((((y + 0.3 * h) % span) + span) % span) - 0.3 * h;
      return { x, y };
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      // 빛망울 (가장 뒤, 가산 혼합으로 은은하게)
      ctx.globalCompositeOperation = 'lighter';
      for (const o of orbs) {
        const ox = o.x * w + Math.sin(now / 4200 + o.phase) * o.sway + curX * 22 * (o.r / 60);
        const oy = o.y * h + curY * 16 * (o.r / 60);
        const ex = Math.abs(ox - w / 2) / (w / 2);
        const ow = 0.3 + 0.7 * smoothstep(0.3, 0.9, ex);
        const pulse = reduce ? 1 : 0.75 + 0.25 * Math.sin(now / 3100 + o.phase * 2);
        ctx.globalAlpha = Math.min(1, o.alpha * ow * pulse);
        ctx.drawImage(sprites[o.sprite], ox - o.r, oy - o.r, o.r * 2, o.r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const scrollY = window.scrollY || 0;
      const positions: Array<{ x: number; y: number; wgt: number }> = new Array(stars.length);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const p = project(s, cos, sin, scrollY);
        const wgt = edgeWeight(p.x);
        positions[i] = { x: p.x, y: p.y, wgt };
        if (p.x < -4 || p.x > w + 4 || p.y < -4 || p.y > h + 4 || wgt < 0.04) continue;

        let a = s.alpha * wgt;
        if (s.twinkle && !reduce) {
          a *= 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now / s.twinkle * Math.PI * 2 + s.phase));
        }
        ctx.fillStyle = `rgba(${s.color}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.sparkle) {
          // 밝은 별에 얇은 네 갈래 빛
          ctx.strokeStyle = `rgba(${s.color}, ${(a * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x - 5, p.y);
          ctx.lineTo(p.x + 5, p.y);
          ctx.moveTo(p.x, p.y - 5);
          ctx.lineTo(p.x, p.y + 5);
          ctx.stroke();
        }
      }

      // 별자리 선
      ctx.lineWidth = 0.6;
      for (const [ia, ib] of links) {
        const a = positions[ia];
        const b = positions[ib];
        if (!a || !b) continue;
        if (Math.abs(a.y - b.y) > 200) continue; // 세로 감싸기 경계에서 끊김 방지
        const wgt = Math.min(a.wgt, b.wgt);
        if (wgt < 0.3) continue;
        ctx.strokeStyle = `rgba(${CYAN}, ${(0.16 * wgt).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // 유리잔에 맺힌 빛처럼 별 하나가 번쩍
      for (const gl of glints) {
        const t = (now - gl.born) / gl.life;
        const p = positions[gl.star];
        if (!p || t >= 1) continue;
        const k = Math.sin(t * Math.PI); // 0 → 1 → 0
        const len = 4 + 14 * k;
        const a = 0.9 * k * p.wgt;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5 * a;
        ctx.drawImage(sprites[0], p.x - 9, p.y - 9, 18, 18);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = `rgba(${STARLIGHT}, ${a.toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x - len, p.y);
        ctx.lineTo(p.x + len, p.y);
        ctx.moveTo(p.x, p.y - len * 0.7);
        ctx.lineTo(p.x, p.y + len * 0.7);
        ctx.stroke();
      }

      // 유성
      if (meteor) {
        const t = (now - meteor.born) / meteor.life;
        if (t >= 1) {
          meteor = null;
        } else {
          const x = meteor.x + meteor.vx * t;
          const y = meteor.y + meteor.vy * t;
          const len = 150;
          const speed = Math.hypot(meteor.vx, meteor.vy);
          const tx = x - (meteor.vx / speed) * len;
          const ty = y - (meteor.vy / speed) * len;
          const fade = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
          const grad = ctx.createLinearGradient(tx, ty, x, y);
          grad.addColorStop(0, `rgba(${SKY}, 0)`);
          grad.addColorStop(0.7, `rgba(${CYAN}, ${(0.5 * fade).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = `rgba(${STARLIGHT}, ${fade.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const spawnMeteor = (now: number) => {
      // 본문을 가로지르지 않도록 좌우 가장자리 띠에서 바깥쪽 아래로 떨어진다
      const left = Math.random() < 0.5;
      const band = Math.max(90, w * 0.16);
      const x = left ? Math.random() * band : w - Math.random() * band;
      const y = Math.random() * h * 0.45;
      const dist = 260 + Math.random() * 200;
      const angle = (Math.PI / 180) * (28 + Math.random() * 22);
      meteor = {
        x,
        y,
        vx: (left ? -1 : 1) * Math.cos(angle) * dist,
        vy: Math.sin(angle) * dist,
        born: now,
        life: 700 + Math.random() * 400,
      };
    };

    const frame = (now: number) => {
      if (!document.hidden) {
        const targetRot = turnRef.current * ((Math.PI / 180) * 1.8);
        rot += (targetRot - rot) * 0.045;
        curX += (pointerX - curX) * 0.05;
        curY += (pointerY - curY) * 0.05;
        if (!meteor && now > nextMeteorAt) {
          spawnMeteor(now);
          nextMeteorAt = now + 9000 + Math.random() * 9000;
        }
        // 빛망울은 천천히 위로 떠오르고 위로 사라지면 아래에서 다시 나온다
        const dt = Math.min(0.1, (now - lastNow) / 1000);
        lastNow = now;
        for (const o of orbs) {
          o.y -= o.speed * dt;
          if (o.y < -0.15) o.y = 1.15;
        }
        // 반짝임은 가장자리의 밝은 별 중에서 고른다
        glints = glints.filter((gl) => now - gl.born < gl.life);
        if (now > nextGlintAt && glints.length < 3 && stars.length) {
          for (let tries = 0; tries < 12; tries++) {
            const i = Math.floor(Math.random() * stars.length);
            if (stars[i].r < 1.0) continue;
            glints.push({ star: i, born: now, life: 900 + Math.random() * 600 });
            break;
          }
          nextGlintAt = now + 700 + Math.random() * 1600;
        }
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX / Math.max(1, w) - 0.5;
      pointerY = e.clientY / Math.max(1, h) - 0.5;
    };

    resize();
    window.addEventListener('resize', resize);
    if (!reduce) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

/* =========================================================
   2. 천구 고리 (Orbit Ring)
   화면이 원형으로 열릴 때 그 가장자리를 따라 퍼지는 금빛 눈금 고리.
   ========================================================= */
export const OrbitRing: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  /** 전환 중 새 화면 위에 그려지도록 고리마다 고유한 view-transition-name */
  transitionName?: string;
}> = ({ x, y, r, color, transitionName }) => (
  <div
    aria-hidden="true"
    className="orbit-ring"
    style={
      {
        left: x,
        top: y,
        width: r * 2,
        height: r * 2,
        '--ring-color': color,
        viewTransitionName: transitionName,
      } as React.CSSProperties
    }
  >
    <svg viewBox="0 0 200 200" fill="none" className="w-full h-full overflow-visible">
      <circle
        cx="100"
        cy="100"
        r="99.5"
        stroke="var(--astro-gold)"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx="100"
        cy="100"
        r="98"
        stroke="var(--ring-color)"
        strokeWidth="5"
        strokeDasharray="0.6 2.4"
        vectorEffect="non-scaling-stroke"
        className="orbit-ring-ticks"
      />
      <path
        d="M100 -3.5L101.6 -0.4L104.7 1.2L101.6 2.8L100 5.9L98.4 2.8L95.3 1.2L98.4 -0.4Z"
        fill="var(--ring-color)"
        transform="translate(100 1.2) scale(0.38) translate(-100 -1.2)"
      />
    </svg>
  </div>
);

/* =========================================================
   3. 탭 표시줄 위를 굴러가는 별 (Tab Comet)
   ========================================================= */
export const TabComet: React.FC<{
  box: IndicatorBox;
  color?: string;
  placement?: 'bottom' | 'top';
}> = ({ box, color = 'var(--astro-gold)', placement = 'bottom' }) => {
  // 처음 자리를 잡을 때는 미끄러지지 않고 바로 놓인다
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!box.visible || armed) return;
    const id = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(id);
  }, [box.visible, armed]);

  return (
  <span
    aria-hidden="true"
    className={`tab-comet ${armed ? '' : 'tab-comet--instant'}`}
    style={
      {
        width: box.width,
        transform: `translate(${box.left}px, ${
          placement === 'top' ? box.top : box.top + box.height - 2
        }px)`,
        opacity: box.visible ? 1 : 0,
        '--comet-color': color,
        '--comet-spin': `${box.left * 1.4}deg`,
      } as React.CSSProperties
    }
  >
    <span className="tab-comet-star">✦</span>
  </span>
  );
};

/* =========================================================
   4. 별가루 폭발 (Stardust Burst) — 봉인이 깨질 때
   ========================================================= */
export const StardustBurst: React.FC<{ color: string; count?: number }> = ({
  color,
  count = 42,
}) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 70 + Math.random() * 120;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          size: 2 + Math.random() * 3,
          delay: Math.random() * 140,
          duration: 900 + Math.random() * 700,
          star: i % 4 === 0,
          gold: i % 3 !== 0,
        };
      }),
    [count]
  );

  return (
    <div className="stardust-burst" aria-hidden="true">
      {particles.map((p, i) => (
        <span
          key={i}
          className={p.star ? 'stardust-star' : ''}
          style={
            {
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              width: p.star ? undefined : p.size,
              height: p.star ? undefined : p.size,
              fontSize: p.star ? p.size * 3.2 : undefined,
              color: p.gold ? 'var(--astro-gold)' : color,
              backgroundColor: p.star ? 'transparent' : p.gold ? 'var(--astro-gold)' : color,
              animationDelay: `${p.delay}ms`,
              animationDuration: `${p.duration}ms`,
            } as React.CSSProperties
          }
        >
          {p.star ? '✦' : null}
        </span>
      ))}
    </div>
  );
};

/* =========================================================
   5. 별빛으로 한 글자씩 떠오르는 제목 (Starlit Title)
   ========================================================= */
export const StarlitTitle: React.FC<{ text: string; stepMs?: number }> = ({
  text,
  stepMs = 55,
}) => {
  // 글자마다 별빛을 켜되, 어절은 한 덩어리로 묶어 줄바꿈이 낱말 가운데서 일어나지 않게 한다
  const words = text.split(' ');
  let index = 0;
  return (
    <span>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => {
        const letters = Array.from(word);
        const start = index;
        index += letters.length + 1;
        return (
          <React.Fragment key={`w-${w}`}>
            {w > 0 && ' '}
            <span aria-hidden="true" className="inline-block whitespace-nowrap">
              {letters.map((ch, i) => (
                <span
                  key={`${ch}-${i}`}
                  className="star-letter"
                  style={{ animationDelay: `${120 + (start + i) * stepMs}ms` }}
                >
                  {ch}
                </span>
              ))}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
};
