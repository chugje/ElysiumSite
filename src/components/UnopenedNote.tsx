import React from 'react';
import { ChapterData } from '../data/elysiumData';

/**
 * 펼치지 않은 앞선 장이 있을 때 목록 아래에 두는 한 줄 안내.
 * (예: 제2장 입장 링크로 온 사람에게 '제1장의 인물은 아직 펼치지 않았습니다 · 제1장 펼치기')
 */
export const UnopenedNote: React.FC<{
  chapters: ChapterData[];
  /** 무엇을 가려 두었는지: '인물은', '나라는', '연대기는' 처럼 조사까지 붙여 넘긴다 */
  what: string;
  onEnter: (chNum: number) => void;
}> = ({ chapters, what, onEnter }) => {
  if (chapters.length === 0) return null;
  const first = chapters[0];
  return (
    <div className="entry-note entry-note--row" style={{ fontFamily: 'var(--font-ui)' }}>
      <p className="entry-note-text">
        <span style={{ color: first.colorHex }}>✧ </span>
        {chapters.map((c) => `${c.labelKo} 「${c.title}」`).join(', ')}의 {what} 아직 펼치지 않았습니다.
      </p>
      <button
        type="button"
        onClick={() => onEnter(first.num)}
        className="press entry-note-button"
        style={{ color: first.colorHex, borderColor: first.colorHex }}
      >
        {first.labelKo} 펼치기
      </button>
    </div>
  );
};
