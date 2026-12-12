import React, { useEffect, useRef } from 'react';

interface ConfirmClearModalProps {
  isOpen: boolean;
  reachedLabel: string;
  unlockedEndings: number;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * '기록 지우기'를 누르면 바로 지우지 않고 한 번 더 묻는 확인 창.
 * 실수로 누르는 일을 막기 위해 처음 초점은 '취소'에 둔다.
 */
export const ConfirmClearModal: React.FC<ConfirmClearModalProps> = ({
  isOpen,
  reachedLabel,
  unlockedEndings,
  onCancel,
  onConfirm,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 animate-backdrop-fade"
      style={{ backgroundColor: 'rgba(7, 10, 26, 0.82)' }}
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-clear-title"
        aria-describedby="confirm-clear-desc"
        className="sheet-safe relative w-full sm:max-w-[440px] double-rule-rubric p-6 sm:p-7 animate-modal-enter"
        style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--text-starlight)', fontFamily: 'var(--font-ui)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="confirm-clear-title"
          className="text-[21px] font-bold mb-3"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          정말 기록을 지우시겠어요?
        </h2>
        <div id="confirm-clear-desc" className="space-y-3 text-[14px] leading-relaxed">
          <p className="text-[var(--text-starlight)]">
            이 브라우저에 저장된 진행 기록이 모두 사라지고, 제1장 처음 상태로 돌아갑니다.
            지운 기록은 되돌릴 수 없으며, 다시 열려면 엔딩 코드를 처음부터 입력하셔야 합니다.
          </p>
          <ul className="p-3 single-rule bg-[rgba(7,10,28,0.5)] text-[13px] text-[var(--text-dim)] space-y-1">
            <li>✦ 지금까지 펼친 장: {reachedLabel}</li>
            <li>✦ 모아 둔 결말 증표: {unlockedEndings}개</li>
          </ul>
        </div>
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-[14px] font-semibold single-rule cursor-pointer bg-[rgba(7,10,28,0.45)]"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2.5 text-[14px] font-bold single-rule cursor-pointer"
            style={{ backgroundColor: 'var(--vermilion)', color: '#070a1c' }}
          >
            기록 지우기
          </button>
        </div>
      </div>
    </div>
  );
};
