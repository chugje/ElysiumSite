import React from 'react';
import { CHARACTERS, ChapterData, ChapterId } from '../data/elysiumData';
import { ChapterWheel } from './ChapterWheel';
import { StarlitTitle } from './CelestialEffects';
import { GoldIcon } from './EngravingArt';
import { chapterState, useAccess } from '../lib/access';

interface HomeViewProps {
  chapters: ChapterData[];
  focusChapter: number;
  reachedChapter: number;
  onChangeFocusChapter: (chNum: number) => void;
  /** 펼치지 않은 앞선 장을 펼치기 (확인 창을 거친다) */
  onEnterChapter: (chNum: number) => void;
  onNavigateToSection: (
    section: 'worldview' | 'characters' | 'chronicles',
    chId?: ChapterId
  ) => void;
  onOpenCodeModal: () => void;
  onShowToast: (msg: string) => void;
}

/** 표지 밖으로 튀어나오는 거대한 장 번호: 'I'~'VIII'은 라틴 대문자, 종장은 '終' */
const jacketNumeral = (ch: ChapterData) => (ch.id === 'END' ? '終' : ch.id);

/** 표지 위로 천천히 떠오르는 작은 빛망울 자리 (고정값이라 매번 같은 자리) */
const JACKET_ORBS = [
  { left: '58%', top: '26%', size: 10, delay: '0s' },
  { left: '74%', top: '60%', size: 15, delay: '-2.4s' },
  { left: '86%', top: '34%', size: 7, delay: '-4.8s' },
  { left: '66%', top: '78%', size: 9, delay: '-6.6s' },
];

const STAIRS: Array<{
  key: 'characters' | 'worldview' | 'chronicles';
  title: string;
  icon: 'astrolabe' | 'star' | 'quill';
}> = [
  { key: 'characters', title: '이번 장의 인물', icon: 'astrolabe' },
  { key: 'worldview', title: '이번 장의 무대', icon: 'star' },
  { key: 'chronicles', title: '이번 장의 연대기', icon: 'quill' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  chapters,
  focusChapter,
  reachedChapter,
  onChangeFocusChapter,
  onEnterChapter,
  onNavigateToSection,
  onOpenCodeModal,
  onShowToast,
}) => {
  const access = useAccess();
  const focusCh = chapters.find((c) => c.num === focusChapter) || chapters[0];
  // 이 장으로 바로 들어와서 아직 펼치지 않은 앞선 장 (예: 제2장 입장 링크로 온 사람의 제1장)
  const unopenedEarlier = chapters.filter(
    (c) => c.num < focusCh.num && chapterState(access, c.num) === 'enterable'
  );
  const gotEndings = focusCh.endings.filter((e) => e.unlocked).length;

  const stairText = (key: 'characters' | 'worldview' | 'chronicles') => {
    if (key === 'characters') {
      const chars = CHARACTERS.filter(
        (c) => c.chapterNum === focusCh.num && !c.rumor && !c.isPlaceholder
      );
      if (chars.length > 0) {
        const names = chars.slice(0, 4).map((c) => c.name).join(' · ');
        return chars.length > 4 ? `${names} 등 ${chars.length}명의 인물` : `${names}`;
      }
      return '아직 공개된 인물이 없습니다';
    }
    if (key === 'worldview') return focusCh.regions;
    return focusCh.chronicleStatus === '해제됨'
      ? '줄거리와 결말 기록'
      : '봉인된 줄거리와 결말 기록';
  };

  return (
    <div className="home-stage pb-14">
      {/* 왼쪽: 장 선택 휠 (넓은 화면에서는 아래 계단까지 세로로 걸쳐 있다) */}
      <div className="home-stage-wheel">
        <ChapterWheel
          chapters={chapters}
          focusChapter={focusChapter}
          onSelect={onChangeFocusChapter}
          onEnter={(ch) => onEnterChapter(ch.num)}
          onLocked={(ch) =>
            onShowToast(
              `${ch.labelKo} 「${ch.title}」에는 아직 닿지 않았습니다.`
            )
          }
        />
      </div>

      {/* =========================================================
          오른쪽 위: 음반 재킷 같은 중심 장 표지
          - 거대한 장 번호가 표지 위 테두리를 뚫고 솟아 있다
          - 라틴 부제는 오른쪽 가장자리를 따라 세로로 흐른다
         ========================================================= */}
      <div
        className="home-stage-jacket jacket"
        style={{ '--hero-tint': focusCh.colorHex } as React.CSSProperties}
      >
        <span className="jacket-numeral" aria-hidden="true">
          {jacketNumeral(focusCh)}
        </span>

        <article className="astrolabe-box lucent-hero bg-[var(--bg-box)] overflow-hidden">
          <div className="lucent-hero-backdrop" aria-hidden="true">
            <span className="lucent-hero-beam lucent-hero-beam--a" />
            <span className="lucent-hero-beam lucent-hero-beam--b" />
            {JACKET_ORBS.map((orb, i) => (
              <span
                key={i}
                className="lucent-hero-orb"
                style={{
                  left: orb.left,
                  top: orb.top,
                  width: orb.size,
                  height: orb.size,
                  animationDelay: orb.delay,
                }}
              />
            ))}
          </div>

          <div className="jacket-body relative p-6 sm:p-9 md:p-11 md:pr-20 space-y-5">
            <div className="flex flex-wrap items-center gap-3" style={{ fontFamily: 'var(--font-ui)' }}>
              <span
                className="lucent-chip"
                style={{ backgroundColor: focusCh.colorHex, color: 'var(--gold-btn-text)' }}
              >
                {focusCh.labelKo}
              </span>
              {focusCh.provisionalTitle && (
                <span className="provisional-chip" title="정식 제목이 정해지기 전 임시로 붙인 이름">
                  가제
                </span>
              )}
              <span className="text-sm text-[var(--text-dim)]">{focusCh.regions}</span>
            </div>

            <h1
              className="jacket-title text-[36px] sm:text-[44px] xl:text-[52px] font-extrabold"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              <StarlitTitle key={focusCh.id} text={focusCh.title} />
            </h1>

            <p
              className="text-[16.5px] leading-[1.85] manuscript-measure"
              style={{ fontFamily: 'var(--font-body)', color: 'var(--text-starlight)' }}
            >
              {focusCh.shortIntro}
            </p>

            <div
              className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-2"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              <button
                type="button"
                onClick={onOpenCodeModal}
                className="press gold-sheen inline-flex items-center justify-center gap-2 px-6 min-h-[50px] sm:min-h-0 py-3 text-[15px] sm:text-[14px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--astro-gold)', color: 'var(--gold-btn-text)' }}
              >
                <GoldIcon name="seal" size={16} color="var(--gold-btn-text)" />
                <span>엔딩 코드 입력</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateToSection('characters', focusCh.id)}
                className="press double-rule inline-flex items-center justify-center gap-2 px-6 min-h-[50px] sm:min-h-0 py-3 text-[15px] sm:text-[14px] font-semibold bg-[rgba(7,10,28,0.45)] cursor-pointer"
                style={{ color: 'var(--text-starlight)' }}
              >
                이 장의 인물 보기
              </button>
            </div>

            {/* 앞선 장을 건너뛰고 들어온 사람에게: 앞선 장은 가려 두었고, 원할 때 펼칠 수 있다 */}
            {unopenedEarlier.length > 0 && (
              <div className="entry-note" style={{ fontFamily: 'var(--font-ui)' }}>
                <p className="entry-note-text">
                  <strong className="block text-[var(--text-starlight)] text-[15px] mb-0.5">
                    {unopenedEarlier.length === 1 ? unopenedEarlier[0].labelKo : '앞선 장'}을 몰라도 시작할 수 있습니다
                  </strong>
                  스포일러가 없도록{' '}
                  {unopenedEarlier.map((c) => `${c.labelKo} 「${c.title}」`).join(', ')}의 인물, 나라, 줄거리는 가려
                  두었습니다. {unopenedEarlier.length === 1 ? unopenedEarlier[0].labelKo : '앞선 장'}을 시작할 때 펼쳐 보세요.
                </p>
                <button
                  type="button"
                  onClick={() => onEnterChapter(unopenedEarlier[0].num)}
                  className="press entry-note-button"
                  style={{ color: unopenedEarlier[0].colorHex, borderColor: unopenedEarlier[0].colorHex }}
                >
                  {unopenedEarlier[0].labelKo} 펼치기
                </button>
              </div>
            )}
          </div>

          {/* 재킷 아래 띠: 결말 수집 · 제작 상태 */}
          <div
            className="relative flex flex-wrap items-center gap-x-6 gap-y-2 px-6 sm:px-9 md:px-11 py-3.5 border-t border-[var(--rule-inner)] bg-[rgba(7,10,28,0.45)] text-[13.5px]"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <span className="flex items-center gap-2" title="결말 수집 현황">
              <span className="tracking-[0.2em]" style={{ color: focusCh.colorHex }}>
                {focusCh.endings.map((e) => (e.unlocked ? '✦' : '✧')).join('')}
              </span>
              <span className="text-[var(--text-dim)]">
                결말 {gotEndings}/{focusCh.endings.length}
              </span>
            </span>
            <span className="text-[var(--text-dim)]">{focusCh.productionStatus}</span>
          </div>
        </article>
      </div>

      {/* =========================================================
          오른쪽 아래: 사선으로 내려가는 계단형 바로가기
         ========================================================= */}
      <div className="home-stage-stairs stairs">
        {STAIRS.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onNavigateToSection(item.key, focusCh.id)}
            className="press stair-card star-spotlight double-rule bg-[var(--bg-box)] text-left cursor-pointer"
            style={{ '--stair': i } as React.CSSProperties}
          >
            <span className="stair-card-inner">
              <span className="flex items-center justify-between gap-3">
                <span
                  className="text-[19px] font-bold"
                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-starlight)' }}
                >
                  {item.title}
                </span>
                <GoldIcon name={item.icon} size={18} />
              </span>
              <span
                className="block text-[13.5px] text-[var(--text-dim)] leading-relaxed"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                {stairText(item.key)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
