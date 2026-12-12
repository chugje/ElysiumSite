import React, { useEffect, useRef } from 'react';
import { ChapterData } from '../data/elysiumData';
import { objectParticle } from '../lib/access';
import { WaxSeal } from './EngravingArt';

interface ChapterEntryModalProps {
  /** 펼칠 장 (null 이면 닫힘) */
  chapter: ChapterData | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * 앞선 장 펼치기 확인 창.
 * 제2장 입장 링크로 들어온 사람이 제1장을 시작할 때 누른다.
 * 그 장의 소개 정보(인물 · 나라 · 용어)만 열리고, 줄거리와 결말은 엔딩 코드를 넣어야 열린다.
 */
export const ChapterEntryModal: React.FC<ChapterEntryModalProps> = ({ chapter, onCancel, onConfirm }) => {
  const confirmRef = useRef<HTMLButtonElement>(null);
  const isOpen = chapter !== null;

  useEffect(() => {
    if (!isOpen) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  if (!chapter) return null;
  const titleWithParticle = `${chapter.labelKo} 「${chapter.title}」${objectParticle(chapter.title)}`;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 animate-backdrop-fade"
      style={{ backgroundColor: 'rgba(7, 10, 26, 0.82)' }}
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chapter-entry-title"
        aria-describedby="chapter-entry-desc"
        className="sheet-safe relative w-full sm:max-w-[460px] double-rule-gold p-6 sm:p-7 animate-modal-enter"
        style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--text-starlight)', fontFamily: 'var(--font-ui)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3.5 mb-4">
          <WaxSeal chapterId={chapter.id} state="sealed" size={46} />
          <h2
            id="chapter-entry-title"
            className="text-[20px] sm:text-[21px] font-bold leading-snug"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {titleWithParticle} 펼칠까요?
          </h2>
        </div>
        <div id="chapter-entry-desc" className="space-y-3 text-[14px] leading-relaxed">
          <p>
            {chapter.labelKo}의 인물, 나라, 용어가 인물 기록부와 세계관 서고에 더해집니다.
          </p>
          <p className="p-3 single-rule bg-[rgba(7,10,28,0.5)] text-[13px] text-[var(--text-dim)]">
            {chapter.labelKo}의 줄거리와 결말은 그대로 봉인됩니다. {chapter.labelKo}을 마치고 받은 엔딩 코드를
            넣으면 열립니다.
          </p>
        </div>
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-[14px] font-semibold single-rule cursor-pointer bg-[rgba(7,10,28,0.45)]"
          >
            취소
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className="gold-sheen px-5 py-2.5 text-[14px] font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--astro-gold)', color: 'var(--gold-btn-text)' }}
          >
            {chapter.labelKo} 펼치기
          </button>
        </div>
      </div>
    </div>
  );
};
