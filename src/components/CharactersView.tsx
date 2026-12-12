import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CHAPTER_COLORS,
  CHARACTERS,
  CharacterData,
  ChapterData,
  ChapterId,
} from '../data/elysiumData';
import {
  CharacterPortrait,
  EXPRESSIONS,
  ExpressionType,
  pickMood,
  portraitUrls,
  TermText,
  WaxSeal,
} from './EngravingArt';
import { UnopenedNote } from './UnopenedNote';
import { canSee, chapterState, openedScopeLabel, useAccess } from '../lib/access';

interface CharactersViewProps {
  chapters: ChapterData[];
  focusChapter: number;
  reachedChapter: number;
  /** 펼치지 않은 앞선 장을 펼치기 (확인 창을 거친다) */
  onEnterChapter: (chNum: number) => void;
  onOpenCodeModal: () => void;
}

export const CharactersView: React.FC<CharactersViewProps> = ({
  chapters,
  focusChapter,
  reachedChapter,
  onEnterChapter,
  onOpenCodeModal,
}) => {
  // 규칙 1: 펼친 장의 인물만 보인다 (이름만 전해지는 인물은 어느 장에서든 보인다)
  const access = useAccess();
  const visibleCharacters = CHARACTERS.filter((c) => canSee(access, c));

  // 기본 필터는 중심 장에 맞춤
  const [factionFilter, setFactionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  // 이전 장의 인물 묶음 (기본 접힘)
  const [prevCharsExpanded, setPrevCharsExpanded] = useState<boolean>(false);

  // 상세 인물 모달: 카드를 클릭했을 때 창이 떠서 열람 (null이면 닫힘)
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterData | null>(null);
  const [expression, setExpression] = useState<ExpressionType>('평소');

  useEffect(() => {
    setFactionFilter('ALL');
    // 이 장에 기록된 인물이 아직 없으면, 빈 칸 대신 앞선 장의 인물을 바로 펼쳐 둔다
    setPrevCharsExpanded(
      !CHARACTERS.some((c) => !c.rumor && c.chapterNum === focusChapter)
    );
    setSelectedCharacter(null);
    setExpression('평소');
  }, [focusChapter, reachedChapter]);

  // ESC 키로 상세 모달 닫기
  useEffect(() => {
    if (!selectedCharacter) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCharacter(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCharacter]);

  const focusChData = chapters.find((c) => c.num === focusChapter) || chapters[0];

  // 중심 장 인물 묶음 vs 앞선 장 인물 묶음
  const filterFn = (char: CharacterData) => {
    if (factionFilter !== 'ALL' && char.faction !== factionFilter) return false;
    if (
      searchQuery.trim() &&
      !char.name.includes(searchQuery.trim()) &&
      !char.title.includes(searchQuery.trim())
    ) {
      return false;
    }
    return true;
  };

  const focusChapterChars = visibleCharacters
    .filter((c) => !c.rumor && c.chapterNum === focusChapter)
    .filter(filterFn);

  const previousChapterChars = visibleCharacters
    .filter((c) => !c.rumor && c.chapterNum < focusChapter)
    .filter(filterFn);

  // 이름만 전해지는 인물 (1등급 명부 등): 아직 이야기에 나오지 않았으므로 따로 모은다
  const rumoredChars = visibleCharacters.filter((c) => c.rumor).filter(filterFn);
  const [rumorExpanded, setRumorExpanded] = useState<boolean>(false);

  // 앞선 장 묶음의 제목: 하나면 '제1장 · 제목', 여럿이면 '제1장~제N장'
  const previousOpened = chapters.filter(
    (c) => c.num < focusChapter && chapterState(access, c.num) === 'open'
  );
  const previousChapterLabel =
    previousOpened.length <= 1
      ? previousOpened.map((c) => `${c.labelKo} · ${c.title}`).join('')
      : `${previousOpened[0].labelKo}~${previousOpened[previousOpened.length - 1].labelKo}`;
  // 이 장으로 바로 들어와 아직 펼치지 않은 앞선 장
  const unopenedEarlier = chapters.filter(
    (c) => c.num < focusChapter && chapterState(access, c.num) === 'enterable'
  );

  // 도달한 장에 존재하는 세력만 필터 칩에 노출 (도달 장 이후 세력은 그리지 않음)
  const availableFactions = Array.from(
    new Set(visibleCharacters.map((c) => c.faction))
  );

  // 저장소에 실제로 올라온 표정만 탭으로 보여 준다
  const expressions: ExpressionType[] = selectedCharacter?.imageMoods
    ? EXPRESSIONS.filter((_, i) => selectedCharacter.imageMoods!.includes(String(i + 1)))
    : [];

  // 상세 창의 관련 인물: 도달 장 이하에 있는 인물만
  const visibleRelations = (selectedCharacter?.relatedCharacters ?? []).flatMap((rel) => {
    const target = CHARACTERS.find((c) => c.id === rel.id);
    return target && canSee(access, target) ? [{ rel, target }] : [];
  });

  const isChUnlocked = (chId: ChapterId) =>
    chapters.find((c) => c.id === chId)?.chronicleStatus === '해제됨';

  // 인물을 열 때의 첫 표정: 평소 이미지가 없으면 저장소에 있는 첫 표정
  const firstExpression = (c: CharacterData): ExpressionType =>
    EXPRESSIONS[pickMood(1, c.imageMoods) - 1] ?? '평소';

  // 인물 카드: 별이 떠오르듯 차례로 나타나고, 마우스가 있는 곳이 은은하게 밝아진다
  const renderCharacterCard = (char: CharacterData, idx = 0) => {
    const isHovered = hoveredCardId === char.id;
    const isSelected = selectedCharacter?.id === char.id;
    const chInfo = CHAPTER_COLORS[char.chapterId];

    return (
      <div
        key={char.id}
        onMouseEnter={() => setHoveredCardId(char.id)}
        onMouseLeave={() => setHoveredCardId(null)}
        onClick={() => {
          setSelectedCharacter(char);
          setExpression(firstExpression(char));
        }}
        style={{ animationDelay: `${Math.min(idx, 9) * 70}ms` }}
        className={`press star-rise star-spotlight group cursor-pointer transition-colors p-2 sm:p-3 flex flex-col justify-between min-w-0 ${
          isHovered || isSelected
            ? 'astrolabe-box bg-[var(--bg-abyss)]'
            : 'double-rule bg-[var(--bg-box)]'
        }`}
      >
        <div>
          {/* 상단 메타: 등급 배지 & 장 별 인장 */}
          <div
            className="flex items-center justify-between gap-1 mb-2 text-[11px] sm:text-xs"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <span
              className="px-1.5 sm:px-2 py-0.5 single-rule font-semibold truncate min-w-0"
              style={{
                backgroundColor: 'var(--bg-abyss)',
                color: char.isPlaceholder ? chInfo.hex : 'var(--text-starlight)',
              }}
            >
              {char.rank}
            </span>
            <span
              className="font-bold text-xs flex items-center gap-1"
              style={{ color: chInfo.hex }}
            >
              <span>✦</span>
              <span style={{ fontFamily: 'var(--font-roman)' }}>{chInfo.roman}</span>
            </span>
          </div>

          {/* 아스트롤라베 눈금 고리 액자 초상 */}
          <CharacterPortrait
            characterId={char.id}
            name={char.name}
            imageUrl={char.portraitImage}
            imageCode={char.imageCode}
            chapterId={char.chapterId}
            moods={char.imageMoods}
            goldFrameActive={isHovered || isSelected}
            size="card"
          />

          {/* 이름 리본 */}
          <div
            className="mt-3 py-1.5 px-2.5 text-center single-rule"
            style={{
              backgroundColor: 'var(--bg-abyss)',
              borderColor: isHovered ? 'var(--astro-gold)' : 'var(--rule-outer)',
            }}
          >
            <h3
              className="text-[15px] sm:text-base md:text-lg font-bold leading-snug truncate"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-starlight)' }}
            >
              {char.name}
            </h3>
            <span
              className="block text-xs truncate"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--text-dim)' }}
            >
              {char.title}
            </span>
          </div>

          <p
            className="hidden sm:block mt-2 text-xs leading-relaxed text-[var(--text-dim)] line-clamp-2"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {char.oneLine}
          </p>
        </div>

        <div
          className="mt-3 pt-2 border-t border-[var(--rule-inner)] flex items-center justify-between text-[11px]"
          style={{ fontFamily: 'var(--font-ui)' }}
        >
          <span className="text-[var(--text-dim)] truncate">{char.faction}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 캐릭터 머리: 상자 없이 큰 제목, 뒤로 흘러나가는 'Personae', 오른쪽에 검색 */}
      <header
        className="page-masthead"
        style={{ '--rail-color': focusChData.colorHex } as React.CSSProperties}
      >
        <span className="masthead-word" aria-hidden="true">
          Personae
        </span>
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <p
              className="text-sm font-semibold"
              style={{ color: focusChData.colorHex, fontFamily: 'var(--font-ui)' }}
            >
              {openedScopeLabel(access, chapters)} 등장한 인물
            </p>
            <h1 className="masthead-title" style={{ fontFamily: 'var(--font-heading)' }}>
              인물 기록부
            </h1>
          </div>

          <div className="w-full md:w-64 md:mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="인물 이름 또는 직책 검색"
              aria-label="인물 검색"
              className="w-full px-3.5 min-h-[46px] md:min-h-0 py-2 text-base md:text-[13px] single-rule bg-[var(--bg-abyss)] focus:outline-none focus:border-[var(--astro-gold)]"
              style={{ color: 'var(--text-starlight)' }}
            />
          </div>
        </div>
        <div className="masthead-rule" aria-hidden="true" />

        <div className="relative pt-5">
          {/* 세력 필터 칩 (도달 장 이하의 세력만 노출) */}
          <div
            className="swipe-row swipe-row--wrap-md -mx-4 px-4 md:mx-0 md:px-0 items-center gap-1.5 text-[13px] md:text-xs"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <button
              type="button"
              onClick={() => setFactionFilter('ALL')}
              className="press px-3.5 md:px-2.5 min-h-[38px] md:min-h-0 py-1 single-rule cursor-pointer"
              style={{
                backgroundColor:
                  factionFilter === 'ALL' ? 'var(--astro-gold)' : 'var(--bg-abyss)',
                color:
                  factionFilter === 'ALL' ? 'var(--gold-btn-text)' : 'var(--text-starlight)',
                fontWeight: factionFilter === 'ALL' ? 700 : 400,
              }}
            >
              전체
            </button>
            {availableFactions.map((fac) => {
              const active = factionFilter === fac;
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => setFactionFilter(active ? 'ALL' : fac)}
                  className="press px-3.5 md:px-2.5 min-h-[38px] md:min-h-0 py-1 single-rule cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--astro-gold)' : 'var(--bg-abyss)',
                    color: active ? 'var(--gold-btn-text)' : 'var(--text-starlight)',
                    fontWeight: active ? 700 : 400,
                  }}
                >
                  {fac}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* =========================================================
          1. 첫 번째 묶음 (언제나 펼쳐짐): 중심 장의 인물
             - 상태 A (중심 1): 제1장 인물 7명
             - 상태 B (중심 2): 제2장 인물 A~D 자리표시 카드 4장 (알테리온 공국 & 클레베르 제국)
         ========================================================= */}
      <section className="double-rule bg-[var(--bg-box)] p-4 sm:p-5 md:p-6">
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 border-b-2"
          style={{ borderColor: focusChData.colorHex }}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: focusChData.colorHex }}>✦</span>
            <h2 className="text-[22px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              {focusChData.labelKo} 「{focusChData.title}」의 인물 ({focusChapterChars.length}명)
            </h2>
          </div>
        </div>

        {/* 가로로 긴 캐릭터 이미지가 시원하게 보이도록 모바일 1열, 태블릿 2열, 데스크톱 2~3열 와이드 격자 적용 */}
        <div
          key={`char-grid-${focusChapter}-${factionFilter}`}
          className="stagger-grid grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5"
        >
          {focusChapterChars.map(renderCharacterCard)}
        </div>

        {focusChapterChars.length === 0 && (
          <div
            className="py-8 px-4 text-center space-y-3"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <p className="text-[15px] text-[var(--text-starlight)]">
              {factionFilter === 'ALL' && !searchQuery
                ? '아직 기록된 인물이 없습니다.'
                : '조건에 맞는 인물이 없습니다.'}
            </p>
            {factionFilter === 'ALL' && !searchQuery && previousChapterChars.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  document.getElementById('prev-chars')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="press inline-flex items-center min-h-[44px] px-5 text-[14px] font-semibold single-rule bg-[var(--bg-abyss)] cursor-pointer"
                style={{ color: 'var(--silver-blue)' }}
              >
                앞선 장의 인물 ↓
              </button>
            ) : (
              (factionFilter !== 'ALL' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setFactionFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="press inline-flex items-center min-h-[44px] px-5 text-[14px] font-semibold single-rule bg-[var(--bg-abyss)] cursor-pointer"
                  style={{ color: 'var(--silver-blue)' }}
                >
                  전체 보기
                </button>
              )
            )}
          </div>
        )}

      </section>

      {/* =========================================================
          1-1. 이름만 전해지는 인물 (아직 등장하지 않음, 기본 접힘)
         ========================================================= */}
      {rumoredChars.length > 0 && (
        <section className="double-rule bg-[var(--bg-abyss)] p-4 sm:p-5">
          <button
            type="button"
            onClick={() => setRumorExpanded(!rumorExpanded)}
            aria-expanded={rumorExpanded}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderLeft: '3px solid var(--silver-blue)', paddingLeft: '12px' }}
          >
            <strong className="block text-lg font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
              이름만 전해지는 인물 ({rumoredChars.length}명)
            </strong>
            <span
              className="text-xs font-semibold px-2.5 py-1 single-rule bg-[var(--bg-box)] shrink-0"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--silver-blue)' }}
            >
              {rumorExpanded ? '접기 ▴' : '펼치기 ▾'}
            </span>
          </button>
          {rumorExpanded && (
            <div className="stagger-grid grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 mt-5 pt-4 border-t border-[var(--rule-outer)] animate-unfurl">
              {rumoredChars.map(renderCharacterCard)}
            </div>
          )}
        </section>
      )}

      {/* 이 장으로 바로 들어와 펼치지 않은 앞선 장이 있으면, 그 장의 인물은 가려 두었다고 알린다 */}
      <UnopenedNote chapters={unopenedEarlier} what="인물은" onEnter={onEnterChapter} />

      {/* =========================================================
          2. 이전 장의 인물 묶음 (아래에 접어 둠: '앞선 장의 인물')
             상태 B (중심 2, 도달 2)일 때 제1장 인물 7명이 여기 접혀 있음
         ========================================================= */}
      {previousChapterChars.length > 0 && (
        <section id="prev-chars" className="double-rule bg-[var(--bg-abyss)] p-4 sm:p-5 scroll-mt-20">
          <button
            type="button"
            aria-expanded={prevCharsExpanded}
            onClick={() => setPrevCharsExpanded(!prevCharsExpanded)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
            style={{
              borderLeft: `3px solid ${CHAPTER_COLORS.I.hex}`,
              paddingLeft: '12px',
            }}
          >
            <div className="flex items-center gap-2">
              <span style={{ color: CHAPTER_COLORS.I.hex }}>✦</span>
              <strong
                className="text-lg font-bold"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                앞선 장의 인물 — {previousChapterLabel} ({previousChapterChars.length}명)
              </strong>
            </div>
            <span
              className="text-xs font-semibold px-2.5 py-1 single-rule bg-[var(--bg-box)]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--silver-blue)' }}
            >
              {prevCharsExpanded ? '접기 ▴' : '펼치기 ▾'}
            </span>
          </button>

          {prevCharsExpanded && (
            <div
              className="stagger-grid grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 mt-5 pt-4 border-t border-[var(--rule-outer)] animate-unfurl"
            >
              {previousChapterChars.map(renderCharacterCard)}
            </div>
          )}
        </section>
      )}

      {/* =========================================================
          3. 인물 상세 모달 창 (카드를 클릭하면 화면 위에 떠서 열람)
         ========================================================= */}
      {/* 본문(main)은 z-10 쌓임 맥락이라, 창이 하단 탭바 아래로 깔리지 않도록 body 에 띄운다 */}
      {selectedCharacter && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 md:p-6 animate-backdrop-fade"
          style={{ backgroundColor: 'rgba(7, 10, 26, 0.8)' }}
          onClick={() => setSelectedCharacter(null)}
        >
          <section
            key={selectedCharacter.id}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCharacter.name} 상세 정보`}
            className="sheet-safe relative w-full sm:max-w-4xl max-h-[90vh] overflow-y-auto overscroll-contain astrolabe-box bg-[var(--bg-modal)] p-5 sm:p-7 md:p-8 animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모바일 하단 시트 핸들 바 */}
            <div className="flex sm:hidden justify-center mb-3">
              <div className="w-12 h-1 bg-[var(--rule-outer)]" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-[var(--rule-outer)] pb-4 mb-6">
              <div>
                <span
                  className="text-xs tracking-widest uppercase block"
                  style={{
                    fontFamily: 'var(--font-roman)',
                    color: CHAPTER_COLORS[selectedCharacter.chapterId].hex,
                  }}
                >
                  {CHAPTER_COLORS[selectedCharacter.chapterId].labelKo} 인물
                </span>
                <h2
                  className="text-[22px] sm:text-[26px] md:text-[30px] font-bold"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {selectedCharacter.name}{' '}
                  <span className="text-base font-normal text-[var(--text-dim)]">
                    — {selectedCharacter.title}
                  </span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCharacter(null)}
                className="px-3 py-1.5 text-xs font-semibold single-rule bg-[var(--bg-abyss)] hover:border-[var(--astro-gold)] cursor-pointer shrink-0"
                style={{ fontFamily: 'var(--font-ui)', color: 'var(--text-starlight)' }}
              >
                닫기 ✕
              </button>
            </div>

            <div className="space-y-6">
              {/* 상단 전폭: 가로 일러스트 & 저장소에 있는 표정만 고르는 탭 */}
              <div className="space-y-3">
                <div
                  key={`${selectedCharacter.id}-${expression}`}
                  className="double-rule p-3 bg-[var(--bg-abyss)] animate-portrait-crossfade"
                >
                  <CharacterPortrait
                    characterId={selectedCharacter.id}
                    name={selectedCharacter.name}
                    imageUrl={selectedCharacter.portraitImage}
                    imageCode={selectedCharacter.imageCode}
                    chapterId={selectedCharacter.chapterId}
                    moods={selectedCharacter.imageMoods}
                    expression={expression}
                    goldFrameActive={true}
                    size="detail"
                  />
                </div>

                {expressions.length > 1 && (
                  <div
                    className="p-2 single-rule bg-[var(--bg-abyss)] grid grid-cols-4 sm:grid-cols-8 gap-1.5"
                    role="group"
                    aria-label="표정"
                    style={{ fontFamily: 'var(--font-ui)' }}
                  >
                    {expressions.map((exp) => {
                      const active = expression === exp;
                      // 누르기 전에 미리 받아 두어 표정이 바로 바뀌게 한다
                      const preload = () => {
                        if (!selectedCharacter.imageCode) return;
                        const img = new Image();
                        const url = portraitUrls(
                          selectedCharacter.id,
                          selectedCharacter.imageCode,
                          pickMood(EXPRESSIONS.indexOf(exp) + 1, selectedCharacter.imageMoods),
                          selectedCharacter.chapterId
                        )[0];
                        if (url) img.src = url;
                      };
                      return (
                        <button
                          key={exp}
                          type="button"
                          aria-pressed={active}
                          onPointerEnter={preload}
                          onFocus={preload}
                          onClick={() => setExpression(exp)}
                          className="py-2 sm:py-1.5 text-xs single-rule cursor-pointer"
                          style={{
                            backgroundColor: active ? 'var(--astro-gold)' : 'var(--bg-box)',
                            color: active ? 'var(--gold-btn-text)' : 'var(--text-starlight)',
                            fontWeight: active ? 700 : 400,
                          }}
                        >
                          {exp}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 하단: 프로필 표, 성격, 말투, 대표 대사, 관련 인물(도달 장 이하만), 봉인된 이면 */}
              <div className="space-y-5">
                <div
                  className="single-rule overflow-hidden text-[14px]"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule-outer)] bg-[var(--bg-abyss)]">
                    <div className="p-3">
                      <span className="block text-xs text-[var(--text-dim)]">나이</span>
                      <strong>{selectedCharacter.age ?? '미상'}</strong>
                    </div>
                    <div className="p-3">
                      <span className="block text-xs text-[var(--text-dim)]">성별</span>
                      <strong>{selectedCharacter.gender ?? '미상'}</strong>
                    </div>
                    <div className="p-3">
                      <span className="block text-xs text-[var(--text-dim)]">등급 / 소속</span>
                      <strong>
                        {selectedCharacter.rank} · {selectedCharacter.faction}
                      </strong>
                    </div>
                    <div className="p-3">
                      <span className="block text-xs text-[var(--text-dim)]">직책</span>
                      <strong>{selectedCharacter.job ?? selectedCharacter.title}</strong>
                    </div>
                  </div>
                </div>

                {/* 한 줄 소개 */}
                <p className="text-[16px] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>
                  {selectedCharacter.oneLine}
                </p>

                {(selectedCharacter.personality ||
                  selectedCharacter.speechStyle ||
                  selectedCharacter.appearance ||
                  selectedCharacter.ability) ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCharacter.ability && (
                      <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                        <h4
                          className="text-xs font-bold text-[var(--astro-gold)] mb-1"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          능력
                        </h4>
                        <p className="text-[15px] leading-relaxed">{selectedCharacter.ability}</p>
                      </div>
                    )}
                    {selectedCharacter.personality && (
                      <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                        <h4
                          className="text-xs font-bold text-[var(--astro-gold)] mb-1"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          성격
                        </h4>
                        <p className="text-[15px] leading-relaxed">{selectedCharacter.personality}</p>
                      </div>
                    )}
                    {selectedCharacter.speechStyle && (
                      <div className="p-4 single-rule bg-[var(--bg-abyss)]">
                        <h4
                          className="text-xs font-bold text-[var(--astro-gold)] mb-1"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          말투
                        </h4>
                        <p className="text-[15px] leading-relaxed">{selectedCharacter.speechStyle}</p>
                      </div>
                    )}
                    {selectedCharacter.appearance && (
                      <div className="p-4 single-rule bg-[var(--bg-abyss)] md:col-span-2">
                        <h4
                          className="text-xs font-bold text-[var(--astro-gold)] mb-1"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          외형
                        </h4>
                        <p className="text-[15px] leading-relaxed">{selectedCharacter.appearance}</p>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* 대표 대사 */}
                {selectedCharacter.quotes.length > 0 && (
                  <div className="space-y-2.5">
                    {selectedCharacter.quotes.map((q, idx) => (
                      <blockquote
                        key={idx}
                        className="p-3.5 double-rule bg-[var(--bg-abyss)] italic text-[16px]"
                        style={{ fontFamily: 'var(--font-body)' }}
                      >
                        {q}
                      </blockquote>
                    ))}
                  </div>
                )}

                {/* 관련 인물 칩 (도달 장 이하의 인물만 표시, 누르면 해당 인물 창으로 전환) */}
                {visibleRelations.length > 0 && (
                  <div>
                    <h4
                      className="text-xs font-bold text-[var(--text-dim)] mb-2"
                      style={{ fontFamily: 'var(--font-ui)' }}
                    >
                      관련 인물
                    </h4>
                    <div className="flex flex-wrap gap-2" style={{ fontFamily: 'var(--font-ui)' }}>
                      {visibleRelations.map(({ rel, target }) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => {
                            setSelectedCharacter(target);
                            setExpression(firstExpression(target));
                          }}
                          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs single-rule bg-[var(--bg-abyss)] hover:border-[var(--astro-gold)] cursor-pointer"
                        >
                          <strong style={{ color: 'var(--silver-blue)' }}>{rel.name}</strong>
                          <span className="text-[var(--text-dim)]">· {rel.relation}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 봉인된 이면 카드 (해당 장의 엔딩 코드로 해제된 경우에만 열람 가능, 기록이 없으면 그리지 않음) */}
                {selectedCharacter.sealedBackstory && (
                <div className="p-4 double-rule bg-[var(--bg-abyss)]">
                  <div
                    className="flex items-center justify-between flex-wrap gap-2 pb-2.5 mb-2.5 border-b border-[var(--rule-inner)]"
                    style={{ fontFamily: 'var(--font-ui)' }}
                  >
                    <span className="text-xs font-bold" style={{ color: 'var(--vermilion)' }}>
                      ✦ {selectedCharacter.sealedTitle}
                    </span>
                  </div>

                  {!isChUnlocked(selectedCharacter.chapterId) ? (
                    <div
                      className="flex items-center justify-between flex-wrap gap-3"
                      style={{ fontFamily: 'var(--font-ui)' }}
                    >
                      <div className="flex items-center gap-3">
                        <WaxSeal chapterId={selectedCharacter.chapterId} state="sealed" size={38} />
                        <span className="text-xs text-[var(--text-dim)]">
                          {selectedCharacter.sealedRequirement}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCharacter(null);
                          onOpenCodeModal();
                        }}
                        className="text-xs font-bold underline cursor-pointer"
                        style={{ color: 'var(--silver-blue)' }}
                      >
                        코드 입력 →
                      </button>
                    </div>
                  ) : (
                    <p className="manuscript-measure text-[15px]">
                      <TermText
                        reachedChapter={reachedChapter}
                        text={selectedCharacter.sealedBackstory}
                      />
                    </p>
                  )}
                </div>
                )}

              </div>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
};
