import { createContext, useContext } from 'react';

/**
 * 장 열람 상태 (어디까지 보여 줄지)
 *
 * - opened: 펼친 장. 그 장의 인물 · 나라 · 용어 같은 소개 정보가 보인다.
 *   제1장부터 차례로 오지 않아도 된다. 제2장 입장 링크(?from=2, /ch2/)로 처음 들어오면 [2] 이고,
 *   제1장은 '펼치기'를 누르거나 제1장 엔딩 코드를 넣어야 열린다.
 * - cleared: 엔딩 코드를 넣은 장. 그 장의 줄거리와 숨은 기록이 보인다.
 * - depth: 가장 멀리 펼친 장. 신의 계보처럼 장을 거듭할수록 드러나는 세계의 비밀에만 쓴다.
 */
export interface Access {
  opened: number[];
  cleared: number[];
  depth: number;
}

export const AccessContext = createContext<Access>({ opened: [1], cleared: [], depth: 1 });
export const useAccess = () => useContext(AccessContext);

export const isOpen = (a: Access, chapterNum: number) => a.opened.includes(chapterNum);

/**
 * 장에 딸린 정보를 보여 줄지.
 * common 이 붙은 것은 어느 장으로 들어왔든 보이는 세계 공통 정보이고,
 * 나머지는 그 장을 펼쳤을 때만 보인다.
 */
export const canSee = (a: Access, item: { chapterNum: number; common?: boolean; rumor?: boolean }) =>
  !!item.common || !!item.rumor || a.opened.includes(item.chapterNum);

/** 장마다 덧붙는 설명 가운데, 펼친 장의 것만 골라 붙인다 */
export const withChapterNotes = (
  a: Access,
  base: string,
  notes?: { chapterNum: number; text: string }[]
) => {
  const extra = (notes ?? []).filter((n) => a.opened.includes(n.chapterNum)).map((n) => n.text);
  return extra.length ? `${base} ${extra.join(' ')}` : base;
};

/** 펼친 장 목록을 정리한다 (범위 밖 값 · 중복 제거, 오름차순) */
export const normalizeOpened = (list: unknown, count: number): number[] | null => {
  if (!Array.isArray(list)) return null;
  const nums = list
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= count);
  const uniq = Array.from(new Set(nums)).sort((x, y) => x - y);
  return uniq.length ? uniq : null;
};

/**
 * 장 목록 위에서 각 장의 상태
 * - open: 펼친 장 (고를 수 있음)
 * - enterable: 더 앞선 장이라 지금 펼칠 수 있는 장 (예: 제2장으로 들어온 사람의 제1장)
 * - locked: 아직 닿지 않은 장 (앞 장의 엔딩 코드나 그 장의 입장 링크로만 열린다)
 */
export type ChapterState = 'open' | 'enterable' | 'locked';
export const chapterState = (a: Access, chapterNum: number): ChapterState =>
  a.opened.includes(chapterNum) ? 'open' : chapterNum < a.depth ? 'enterable' : 'locked';

/**
 * '어디까지 공개했는지' 한 줄 표시.
 * 제1장부터 빈틈없이 펼쳤으면 '제N장 「제목」까지', 아니면 펼친 장만 나열한다.
 */
export const openedScopeLabel = (
  a: Access,
  chapters: { num: number; labelKo: string; title: string }[]
) => {
  const opened = chapters.filter((c) => a.opened.includes(c.num));
  if (opened.length === 0) return '';
  const last = opened[opened.length - 1];
  const contiguousFromOne = opened.every((c, i) => c.num === i + 1);
  if (contiguousFromOne) return `${last.labelKo} 「${last.title}」까지`;
  if (opened.length === 1) return `${last.labelKo} 「${last.title}」`;
  return opened.map((c) => c.labelKo).join(' · ');
};

/** 받침이 있으면 '을', 없으면 '를' (한글이 아니면 '을') */
export const objectParticle = (word: string) => {
  const ch = word.trim().slice(-1);
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return '을';
  return code % 28 === 0 ? '를' : '을';
};

/** 한 장을 마치면(엔딩 코드) 그 장과, 제작이 시작된 다음 장까지 펼친다. '준비 중'인 장은 열지 않는다 */
export const chaptersOpenedByClearing = (
  n: number,
  chapters: { num: number; productionStatus: string }[]
): number[] => {
  const next = chapters.find((c) => c.num === n + 1);
  return next && next.productionStatus !== '준비 중' ? [n, n + 1] : [n];
};
