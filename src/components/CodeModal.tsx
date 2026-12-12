import React, { useState } from 'react';
import { chaptersOpenedByClearing } from '../lib/access';
import { CHAPTER_COLORS, ChapterData, ChapterId } from '../data/elysiumData';
import { StardustBurst } from './CelestialEffects';
import { WaxSeal } from './EngravingArt';

export type CodeModalStatus =
  | 'default'
  | 'verifying'
  | 'error'
  | 'duplicate'
  | 'stored_finale'
  | 'chapter_unlocked'
  | 'ending_added';

interface CodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: ChapterData[];
  /** 지금 펼쳐 둔 장 (코드가 맞았을 때 새로 열리는 장을 알리는 데 쓴다) */
  openedChapters: number[];
  onApplyCodeSuccess: (type: 'chapter_unlocked' | 'ending_added', chapterId: ChapterId, code: string) => void;
  onNavigateToChapter: (chapterId: ChapterId) => void;
}

export const CodeModal: React.FC<CodeModalProps> = ({
  isOpen,
  onClose,
  chapters,
  openedChapters,
  onApplyCodeSuccess,
  onNavigateToChapter,
}) => {
  const [inputCode, setInputCode] = useState('');
  // 이번 코드로 새로 펼쳐진 장 (코드를 넣기 전에 셈해 둔다)
  const [newlyOpened, setNewlyOpened] = useState<number[]>([]);
  const [status, setStatus] = useState<CodeModalStatus>('default');
  const [targetChapterId, setTargetChapterId] = useState<ChapterId>('I');
  const [transitionFrame, setTransitionFrame] = useState<0 | 1 | 2 | 3>(0);

  if (!isOpen) return null;

  const numberedChapterCount = chapters.filter((c) => c.id !== 'END').length;
  const unlockedChapterCount = chapters.filter(
    (c) => c.id !== 'END' && c.chronicleStatus === '해제됨'
  ).length;
  const targetLabel = CHAPTER_COLORS[targetChapterId].labelKo;
  const targetNum = CHAPTER_COLORS[targetChapterId].num;
  const newlyOpenedSelf = newlyOpened.includes(targetNum);
  const newlyOpenedNext = chapters.find((c) => c.num === targetNum + 1 && newlyOpened.includes(c.num));

  // 하이픈·띄어쓰기·괄호를 빼고 영문과 숫자만 비교한다 (N1 RETREAT 2Z2C, n1retreat2z2c 모두 통과)
  const normalize = (str: string) => str.replace(/[^0-9A-Za-z]/g, '').toUpperCase();

  const handleVerify = () => {
    const cleaned = normalize(inputCode);
    if (!cleaned) {
      setStatus('error');
      return;
    }

    setStatus('verifying');

    setTimeout(() => {
      // 전 장(제1장~종장)의 엔딩 슬롯 코드 검색
      for (const ch of chapters) {
        // 엔딩 문장째 붙여 넣어도 그 안의 코드를 찾는다 (아직 코드가 정해지지 않은 빈 칸은 건너뛴다)
        const matchedEnding = ch.endings.find((e) => {
          const code = normalize(e.code);
          return code.length >= 6 && cleaned.includes(code);
        });
        if (matchedEnding) {
          setTargetChapterId(ch.id);
          const chNum = CHAPTER_COLORS[ch.id].num;
          setNewlyOpened(
            chaptersOpenedByClearing(chNum, chapters).filter((n) => !openedChapters.includes(n))
          );
          if (ch.id === 'END' && unlockedChapterCount < numberedChapterCount) {
            // 종장 코드라도 도달 장은 종장까지 올리고 보관 상태 안내
            onApplyCodeSuccess('chapter_unlocked', 'END', matchedEnding.code);
            setStatus('stored_finale');
            return;
          }
          if (matchedEnding.unlocked) {
            setStatus('duplicate');
            return;
          }
          const isNewChapter = ch.chronicleStatus !== '해제됨';
          setStatus(isNewChapter ? 'chapter_unlocked' : 'ending_added');
          onApplyCodeSuccess(
            isNewChapter ? 'chapter_unlocked' : 'ending_added',
            ch.id,
            matchedEnding.code
          );
          return;
        }
      }

      setStatus('error');
    }, 550);
  };

  const runSmartAnimateSequence = () => {
    setTransitionFrame(1); // 1단계: 인장에 금이 감
    setTimeout(() => {
      setTransitionFrame(2); // 2단계: 조각나 떨어짐
    }, 650);
    setTimeout(() => {
      setTransitionFrame(3); // 3단계: 양피지가 위아래로 펼쳐지며 장 화면으로
    }, 1350);
    setTimeout(() => {
      setTransitionFrame(0);
      onClose();
      onNavigateToChapter(targetChapterId);
    }, 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-backdrop-fade"
      style={{ backgroundColor: 'rgba(7, 10, 26, 0.8)' }}
      onClick={onClose}
    >
      <div
        className="sheet-safe relative w-full sm:max-w-[540px] max-h-[90vh] overflow-y-auto overscroll-contain astrolabe-box p-5 sm:p-7 md:p-8 animate-modal-enter"
        style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--text-starlight)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모바일 하단 시트 핸들 바 */}
        <div className="flex sm:hidden justify-center mb-4">
          <div className="w-12 h-1 bg-[var(--rule-outer)]" />
        </div>

        {/* 상단 헤더 */}
        <div className="flex items-start justify-between border-b border-[var(--rule-outer)] pb-4 mb-5">
          <div>
            <h2 className="text-[24px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              엔딩 코드 입력
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-xs single-rule hover:bg-[var(--bg-deep-parchment)] cursor-pointer"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-secondary)' }}
          >
            닫기 ✕
          </button>
        </div>

        {/* 3단계 Smart Animate 전환 시퀀스 오버레이 */}
        {transitionFrame > 0 ? (
          <div className="py-8 text-center">
            {transitionFrame === 1 && (
              <div className="flex flex-col items-center py-6">
                <WaxSeal
                  chapterId={targetChapterId}
                  state="cracking"
                  size={96}
                  className="seal-tremble"
                />
                <p className="mt-4 text-base font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  증표가 공명하며 밀랍 인장에 금이 갑니다…
                </p>
              </div>
            )}

            {transitionFrame === 2 && (
              <div className="flex flex-col items-center py-6">
                <div className="relative">
                  <WaxSeal chapterId={targetChapterId} state="shattered" size={96} />
                  <StardustBurst color={CHAPTER_COLORS[targetChapterId].hex} />
                </div>
                <p className="mt-4 text-base font-bold text-[var(--rubric)]" style={{ fontFamily: 'var(--font-heading)' }}>
                  봉인이 별가루로 흩어지고 금박 문장이 드러납니다!
                </p>
              </div>
            )}

            {transitionFrame === 3 && (
              <div className="double-rule-gold p-6 bg-[var(--bg-deep-parchment)] star-chart-unfurl relative overflow-hidden">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 120"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  fill="none"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <polyline
                    points="30,90 90,40 160,70 230,28 300,62 370,34"
                    stroke={CHAPTER_COLORS[targetChapterId].hex}
                    strokeOpacity="0.45"
                    strokeWidth="1"
                    pathLength={1}
                    className="engrave-draw"
                    style={{ animationDelay: '0.25s' }}
                  />
                  {[
                    [30, 90],
                    [90, 40],
                    [160, 70],
                    [230, 28],
                    [300, 62],
                    [370, 34],
                  ].map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="2.2"
                      fill="var(--astro-gold)"
                      className="engrave-fade"
                      style={{ animationDelay: `${0.3 + i * 0.12}s` }}
                    />
                  ))}
                </svg>
                <h3
                  className="relative text-xl font-bold mb-2"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  연대기가 열립니다
                </h3>
                <p className="relative text-sm text-[var(--ink-secondary)]">
                  {CHAPTER_COLORS[targetChapterId].labelKo} 「
                  {chapters.find((c) => c.id === targetChapterId)?.title}」 본문으로 이동합니다…
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 인장 시각화 + 입력 폼 */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 single-rule bg-[var(--bg-deep-parchment)]">
                <WaxSeal
                  chapterId={targetChapterId}
                  state={
                    status === 'chapter_unlocked'
                      ? 'cracking'
                      : status === 'ending_added'
                        ? 'unlocked'
                        : 'sealed'
                  }
                  size={64}
                  spinning={status === 'verifying'}
                />
                <div className="flex-1">
                  <label
                    htmlFor="ending-code-input"
                    className="block text-xs font-medium mb-1.5"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-secondary)' }}
                  >
                    엔딩 코드
                  </label>
                  <input
                    id="ending-code-input"
                    type="text"
                    value={inputCode}
                    onChange={(e) => {
                      setInputCode(e.target.value);
                      if (status === 'error') setStatus('default');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        handleVerify();
                      }
                    }}
                    placeholder="N1-XXXXXX-XXXX"
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    // 아이폰은 16px 보다 작은 입력칸을 누르면 화면을 확대하므로 휴대폰에서는 16px
                    className="w-full px-3 min-h-[46px] sm:min-h-0 py-2 text-base sm:text-sm single-rule bg-[var(--bg-parchment)] focus:outline-none focus:border-[var(--lapis)] tracking-wider uppercase"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-primary)' }}
                  />
                </div>
              </div>

              <p
                className="text-xs leading-relaxed"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink-secondary)' }}
              >
                채팅 엔딩 화면 마지막 줄의 코드를 입력하세요.
              </p>

              {/* 상태 메시지 박스 (처음 상태에서는 감춘다) */}
              {status !== 'default' && (
              <div
                className={`p-3.5 text-sm ${
                  status === 'error'
                    ? 'double-rule-rubric bg-[var(--bg-deep-parchment)]'
                    : status === 'chapter_unlocked' || status === 'ending_added'
                      ? 'double-rule-gold bg-[var(--bg-deep-parchment)]'
                      : 'single-rule bg-[var(--bg-deep-parchment)]'
                }`}
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                {status === 'verifying' && (
                  <div className="flex items-center gap-2.5 text-[var(--ink-primary)] font-medium">
                    <span className="inline-block w-2 h-2 bg-[var(--gold-leaf)]" />
                    <span>봉인에 증표를 대는 중…</span>
                  </div>
                )}

                {status === 'error' && (
                  <div className="font-medium" style={{ color: 'var(--rubric)' }}>
                    <strong className="block mb-0.5">✕ 틀린 코드입니다.</strong>
                    <span className="font-normal">채팅 엔딩 화면 마지막 줄의 코드와 글자를 다시 맞춰 보세요.</span>
                  </div>
                )}

                {status === 'duplicate' && (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-medium text-[var(--ink-primary)]">
                      ✓ 맞는 코드지만, 이미 기록된 결말입니다.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToChapter(targetChapterId);
                      }}
                      className="text-xs font-semibold underline cursor-pointer"
                      style={{ color: 'var(--lapis)' }}
                    >
                      {targetLabel} 연대기로 이동 →
                    </button>
                  </div>
                )}

                {status === 'stored_finale' && (
                  <div className="text-[var(--ink-primary)]">
                    <strong className="block mb-0.5 text-[var(--lapis)]">보관됨</strong>
                    종장의 증표입니다. 모든 장의 기록이 모이면 저절로 펼쳐집니다. (현재 {unlockedChapterCount}/
                    {numberedChapterCount})
                  </div>
                )}

                {status === 'chapter_unlocked' && (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <strong className="block text-[var(--ink-primary)]">
                      <span className="block" style={{ color: 'var(--astro-gold)' }}>✓ 코드가 맞습니다.</span>
                      {targetLabel}의 봉인이 깨졌습니다.
                      {newlyOpenedSelf && (
                        <span className="block text-sm font-normal text-[var(--text-dim)] mt-0.5">
                          {targetLabel}의 인물, 나라, 용어도 함께 펼쳐졌습니다.
                        </span>
                      )}
                      {newlyOpenedNext && (
                        <span className="block text-sm font-normal text-[var(--text-dim)] mt-0.5">
                          {CHAPTER_COLORS[newlyOpenedNext.id].labelKo} 「{newlyOpenedNext.title}」도 이제 열람할 수 있습니다.
                        </span>
                      )}
                    </strong>
                    <button
                      type="button"
                      onClick={runSmartAnimateSequence}
                      className="px-3 py-1.5 text-xs font-semibold text-[#070a1c] cursor-pointer"
                      style={{ backgroundColor: 'var(--lapis)' }}
                    >
                      연대기 펼치기 →
                    </button>
                  </div>
                )}

                {status === 'ending_added' && (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <strong className="block text-[var(--ink-primary)]">
                      <span className="block" style={{ color: 'var(--astro-gold)' }}>✓ 코드가 맞습니다.</span>
                      {targetLabel}에 새 결말이 기록되었습니다.
                    </strong>
                    <button
                      type="button"
                      onClick={runSmartAnimateSequence}
                      className="px-3 py-1.5 text-xs font-semibold text-[#070a1c] cursor-pointer"
                      style={{ backgroundColor: 'var(--lapis)' }}
                    >
                      연대기 펼치기 →
                    </button>
                  </div>
                )}
              </div>
              )}

              {/* 주요 액션 버튼 */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleVerify()}
                  disabled={status === 'verifying'}
                  className="gold-sheen flex-1 py-2.5 px-4 text-sm font-bold cursor-pointer transition-opacity hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--astro-gold)',
                    color: 'var(--gold-btn-text)',
                    fontFamily: 'var(--font-ui)',
                  }}
                >
                  코드 확인
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
