import React, { useEffect, useState } from 'react';
import {
  CHAPTER_COLORS,
  ChapterData,
  GLOSSARY_TERMS,
  MAP_NATIONS,
} from '../data/elysiumData';
import {
  ChapterDropCap,
  GoldIcon,
  TermText,
  WaxSeal,
} from './EngravingArt';
import type { WorldviewSubTab } from './WorldviewView';
import { UnopenedNote } from './UnopenedNote';
import { chapterState, isOpen, useAccess } from '../lib/access';

interface ChroniclesViewProps {
  chapters: ChapterData[];
  focusChapter: number;
  reachedChapter: number;
  onChangeFocusChapter: (chNum: number) => void;
  /** 펼치지 않은 앞선 장을 펼치기 (확인 창을 거친다) */
  onEnterChapter: (chNum: number) => void;
  onOpenCodeModal: () => void;
  onNavigateToWorldviewTab: (subTab: WorldviewSubTab) => void;
  onNavigateToCharacters: () => void;
}

export const ChroniclesView: React.FC<ChroniclesViewProps> = ({
  chapters,
  focusChapter,
  reachedChapter,
  onChangeFocusChapter,
  onEnterChapter,
  onOpenCodeModal,
  onNavigateToWorldviewTab,
  onNavigateToCharacters,
}) => {
  const access = useAccess();
  const [prevChronicleExpanded, setPrevChronicleExpanded] = useState<boolean>(false);

  useEffect(() => {
    setPrevChronicleExpanded(false);
  }, [focusChapter, reachedChapter]);

  const focusCh = chapters.find((c) => c.num === focusChapter) || chapters[0];
  const chapter1 = chapters[0];

  // 제1장 연대기: 챕터 1 문서의 4막 구성(상태창 일차 기준)을 따른다
  const CHAPTER1_ACTS: { roman: string; title: string; span: string; dropCap?: string; text: string }[] = [
    {
      roman: 'ACTUS I',
      title: '제1막 · 서리',
      span: '1~5일차 · 이야기~소문',
      dropCap: '국',
      text: '경 요새 도시 노보세베르니. 모험가 길드에 이름을 올린 주인공은 하얀 까마귀, 도모보이와 처음 엮입니다. 소각을 기다리던 시체들이 사라지고, 그 흔적을 따라 들어간 폐광에는 무언가가 갉아먹은 듯한 침식의 흔적이 남아 있었습니다. 그곳에서 처음 마주친 드레드 정찰병은 사로잡히자마자 스스로 목숨을 끊었습니다.',
    },
    {
      roman: 'ACTUS II',
      title: '제2막 · 심층',
      span: '6~12일차 · 괴담~전설',
      text: '스론하임의 심층 갱도에서 토르발드를 만나고, 그 아래의 고대 유적에 닿습니다. 벽화에는 판금 갑옷을 두른 기사 열 명이 거대한 용의 모습을 한 전쟁의 신 브륜과 맞서 싸우는 장면이 새겨져 있었습니다. 그 자리에 「진리」는 없었고, 기사의 수도 교단 정설이 말하는 열둘보다 둘이 적었습니다. 프레이야는 이단으로 몰릴 위험을 무릅쓰고 고대 룬의 일부를 해독하고, 주인공의 손에는 룬 파편 하나가 남습니다. 1등급 모험가 「용살자」 크산텐이 이 무렵 일행에 합류할 수도 있습니다.',
    },
    {
      roman: 'ACTUS III',
      title: '제3막 · 결집',
      span: '13~18일차',
      text: '드레드 대군의 진격이 확인됩니다. 차리나 아나스타샤는 흔들리는 귀족들을 붙잡고 스론하임과 동맹을 맺습니다. 그 사이 대주교 마르코바에게는 교황청으로부터 유적의 기록을 불태우라는 밀명이 내려오고, 추기경 발레리오는 속을 알 수 없는 움직임을 보이며, 용족의 지배자 즈메이는 주인공을 시험합니다.',
    },
    {
      roman: 'ACTUS IV',
      title: '제4막 · 방벽',
      span: '19일차~',
      text: '스론하임 전선의 관문에서 공방전이 벌어집니다. 드레드 쪽에서는 세레나, 발카스, 말라카이가 각 전선을 지휘합니다. 방벽을 지켜 내자, 말라카이는 「너희가 섬기는 진리가 무엇을 삼켰는지 아느냐」는 말을 남기고 소멸합니다.',
    },
  ];

  // 북부에서는 의심만 남는다 (진상은 이후 장에서)
  const CHAPTER1_DOUBTS: { title: string; seen: string }[] = [
    { title: '벽화와 교리의 차이', seen: '심층 유적의 벽화에 「진리」가 없습니다.' },
    { title: '교황청의 밀명', seen: '대주교 마르코바가 받은 「유적 기록 소각」 명령.' },
    { title: '드레드의 목적', seen: '사라진 시체들로 지하의 무언가를 캐 가려 했습니다.' },
    { title: '13인의 영웅', seen: '정설은 열둘이 싸웠다는데, 벽화 속 기사는 열 명뿐입니다.' },
  ];

  // 제2장 연대기: 챕터 2 문서의 4막 구성 (결말을 본 뒤에만 보인다. 금지된 진실은 넣지 않는다)
  const CHAPTER2_ACTS: typeof CHAPTER1_ACTS = [
    {
      roman: 'ACTUS I',
      title: '제1막 · 입학',
      span: '1~5일차',
      dropCap: '하',
      text: '늘을 덮은 마법의 빛 아래, 토너먼트 철의 루멘타르. 모험가 길드 지부에 이름을 올린 주인공은 여관 「은빛 등불」에 짐을 풀고 아카데미의 문을 두드립니다. 금서관에서 니콜레타와 룬 파편의 목록을 짜던 중, 파편에 옛 신들과 엘프·세이렌·드워프가 「마력에서 난 자들」로 나란히 새겨져 있고 인간만 빠져 있다는 것을 발견합니다. 그 직후 대마법관 로이렌은 연구를 직접 맡겠다며 원본을 서둘러 가져갑니다. 막이 끝날 무렵, 레온하르트가 장갑 한 짝을 내밀며 결투를 청하고 주인공은 토너먼트에 출전합니다.',
    },
    {
      roman: 'ACTUS II',
      title: '제2막 · 예선',
      span: '6~12일차',
      text: '청색파와 녹색파의 내기판, 세라피나의 후원 제안, 마르첼로의 제자 매매. 클레베르의 돈이 축제를 휘젓는 사이 청색파 대표 알키오네의 번개는 예선부터 비정상적으로 강해지고, 크리세이스는 그 손끝이 검게 질린 것을 봅니다. 게르트루트는 경기장 결계까지 베어 실격되고, 루도비코는 올해 결계 문양이 예년과 다르다는 것을 알아챕니다. 「땅 밑이 운다」던 필리파가 레아를 따라 지하 유적에 갇히고, 그를 구해 내는 길에 금지 구역 문 앞의 새 공사 흔적과 검정·남색 얼룩이 드러납니다.',
    },
    {
      roman: 'ACTUS III',
      title: '제3막 · 본선과 결승',
      span: '13~18일차',
      text: '작년 우승자 시그룬이 알키오네에게 지며 「그 번개, 차가웠어」라는 말을 남기고, 준결승에서 진 레온하르트의 검정·남색 상처는 낫지 않습니다. 로사는 그것이 상처가 아니라 「삭는 것」임을 알아봅니다. 금지 연구 혐의로 일라리아가 연금되고, 추기경 마리아는 니콜레타의 목록과 금서관 기록을 교단에 넘기라고 제안합니다. 결승에서 알키오네의 번개는 검정과 남색으로 폭주하고, 경기가 끝난 뒤 몸이 서서히 삭아 가며 「이 힘은 아카데미에서 받았다」는 말을 남깁니다.',
    },
    {
      roman: 'ACTUS IV',
      title: '제4막 · 지하',
      span: '19일차~',
      text: '단서가 모이자 로이렌이 장갑을 벗습니다. 장갑 속의 손은 검정과 남색으로 삭아 있었습니다. 아델하이트의 수로, 토마소가 아는 옛길, 베아트리체의 물길을 따라 지하로 내려간 주인공은, 공작가의 맹세를 떠올리고 합류한 레온하르트와 동료들과 함께 침식체 앞에서 로이렌과 마주합니다. 「인간만이 제 마력 없이 태어났다. 나는 빌린 채로 늙어 죽지 않겠다.」 로이렌과 침식체를 잇는 의식진을 끊는 싸움이 결말을 가릅니다.',
    },
  ];

  const CHAPTER2_DOUBTS: { title: string; seen: string }[] = [
    { title: '교단의 신성력', seen: '원소 마법이 옛 신들의 권능이라면, 교단이 「진리」의 신성력이라 부르는 빛은 어디서 올까요?' },
    { title: '침식체의 근원', seen: '루멘타르 지하에 잠들어 있던 침식체는 어디서 왔을까요? 누구도 단정하지 못합니다.' },
    { title: '알테리온 건국의 이유', seen: '요새 시절의 벽과 공작가의 「지하를 지켜라」 맹세는 무엇을 지키려던 것일까요?' },
  ];

  const CHRONICLES: Record<number, {
    acts: typeof CHAPTER1_ACTS;
    doubtsTitle: string;
    doubts: { title: string; seen: string }[];
    nextNote: string;
    placesLabel: string;
  }> = {
    1: {
      acts: CHAPTER1_ACTS,
      doubtsTitle: '북부에 남은 의문',
      doubts: CHAPTER1_DOUBTS,
      nextNote:
        '싸움이 끝나면 단축어 「계승기록」으로 주인공의 등급·소속·관계·단서를 정리할 수 있습니다. 이 기록을 다음 장 채팅의 첫 메시지에 붙이면 같은 주인공으로 이어 갈 수 있습니다. 끝내 해독하지 못한 룬 파편은 마법의 성지 알테리온을 가리킵니다.',
      placesLabel: '나로드나야 · 스론하임 · 스론하임 전선',
    },
    2: {
      acts: CHAPTER2_ACTS,
      doubtsTitle: '루멘타르에 남은 의문',
      doubts: CHAPTER2_DOUBTS,
      nextNote:
        '싸움이 끝나면 단축어 「계승기록」으로 주인공의 기록을 정리해 다음 장 채팅의 첫 메시지에 붙일 수 있습니다. 이야기는 이웃 나라 슈레이드로 이어집니다.',
      placesLabel: '알테리온 공국 · 루멘타르',
    },
  };
  const hasChronicle = (ch: ChapterData) => ch.chronicleStatus === '해제됨' && !!CHRONICLES[ch.num];

  const renderUnlockedChapterContent = (chapter1: ChapterData) => {
    const book = CHRONICLES[chapter1.num];
    return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 왼쪽 8컬럼: 장 색 머리글자로 시작하는 4막 줄거리 */}
        <div className="lg:col-span-8 space-y-6">
          {book.acts.map((act) => (
            <article key={act.roman} className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-[var(--rule-inner)] pb-1.5">
                <h4 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
                  {act.title}
                </h4>
                <span
                  className="text-xs text-[var(--text-dim)]"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  {act.span}
                </span>
              </div>
              <p className="manuscript-measure text-[16px] md:text-[17px] leading-[1.75]">
                {act.dropCap && <ChapterDropCap letter={act.dropCap} chapterId={chapter1.id} size="lg" />}
                <TermText reachedChapter={reachedChapter} text={act.text} />
              </p>
            </article>
          ))}

          {/* 종결: 모험기록과 다음 장으로 이어지는 실마리 */}
          <article className="p-4 single-rule bg-[var(--bg-abyss)] space-y-1.5">
            <strong
              className="block text-sm"
              style={{ fontFamily: 'var(--font-ui)', color: chapter1.colorHex }}
            >
              📜 모험기록 · 다음 장으로
            </strong>
            <p className="text-[15px] leading-relaxed">
              {book.nextNote}
            </p>
          </article>
        </div>

        {/* 오른쪽 4컬럼: 북부에 남은 의문 + 여백 방주 */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--rule-outer)] pt-5 lg:pt-0 lg:pl-5 space-y-4">
          <div className="space-y-2.5" style={{ fontFamily: 'var(--font-ui)' }}>
            <span className="block text-sm font-bold" style={{ color: 'var(--astro-gold)' }}>
              {book.doubtsTitle}
            </span>
            {book.doubts.map((d) => (
              <div key={d.title} className="p-3 single-rule bg-[var(--bg-abyss)]">
                <strong className="block text-xs text-[var(--text-starlight)]">{d.title}</strong>
                <p className="text-xs text-[var(--text-dim)] mt-1">{d.seen}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2.5" style={{ fontFamily: 'var(--font-ui)' }}>
            <button
              type="button"
              onClick={() => onNavigateToWorldviewTab('도감')}
              className="block text-xs font-bold underline cursor-pointer"
              style={{ color: 'var(--silver-blue)' }}
            >
              ✦ {book.placesLabel} →
            </button>
            <button
              type="button"
              onClick={onNavigateToCharacters}
              className="block text-xs font-bold underline cursor-pointer"
              style={{ color: 'var(--silver-blue)' }}
            >
              ✦ 이 장의 인물 기록 →
            </button>
          </div>
        </aside>
      </div>

      {/* 엔딩 컬렉션 (✦ 획득 / ✧ 미획득) */}
      <div className="pt-4 border-t border-[var(--rule-outer)]">
        <h4
          className="text-base font-bold mb-3"
          style={{ fontFamily: 'var(--font-heading)', color: 'var(--astro-gold)' }}
        >
          ✦ {chapter1.labelKo} 결말 증표 기록 ({chapter1.endings.filter((e) => e.unlocked).length}/
          {chapter1.endings.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" style={{ fontFamily: 'var(--font-ui)' }}>
          {chapter1.endings.map((slot) => (
            <div
              key={slot.id}
              className={`p-4 ${
                slot.unlocked
                  ? 'double-rule-gold bg-[var(--bg-abyss)]'
                  : 'single-rule border-dashed bg-[var(--bg-abyss)] opacity-80'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <strong style={{ color: slot.unlocked ? chapter1.colorHex : 'var(--text-dim)' }}>
                  {slot.unlocked ? `✦ ${slot.title}` : `✧ ${slot.title.split(' · ')[0]}`}
                </strong>
                {slot.unlocked && (
                  <span className="text-[11px] text-[var(--text-dim)]">{slot.dateUnlocked}</span>
                )}
              </div>
              <p className="text-xs text-[var(--text-starlight)] leading-relaxed">
                {slot.unlocked ? slot.summary : `힌트: ${slot.hint}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  };

  // 아직 채워지지 않은 자리표시 문장은 공개 무대 정보에서 빼고 보여 준다
  const isPendingText = (text?: string) =>
    !text || text.includes('세부 기록') || text.includes('제작과 함께 채워');

  const renderLockedChapterContent = (ch: ChapterData) => {
    // 공개 무대 정보: 이 장의 무대가 되는 나라와, 이 장에서 처음 나오는 용어 (봉인 기록은 넣지 않는다)
    const stageNations = MAP_NATIONS.filter((n) => n.chapterId === ch.id);
    const chapterTerms = GLOSSARY_TERMS.filter((t) => t.chapterNum === ch.num);

    return (
      <div className="space-y-8">
        <div className="max-w-xl mx-auto text-center space-y-5 py-4">
          <div className="flex justify-center">
            <div className="p-4 sm:p-5 double-rule-rubric bg-[var(--bg-abyss)] inline-flex flex-col items-center">
              <WaxSeal chapterId={ch.id} state="sealed" size={72} />
            </div>
          </div>

          <h3
            className="text-xl md:text-2xl font-bold"
            style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-starlight)' }}
          >
            봉인된 연대기
          </h3>

          <div
            className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <button
              type="button"
              onClick={onOpenCodeModal}
              className="press gold-sheen px-5 min-h-[48px] sm:min-h-0 py-2.5 text-[15px] sm:text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--astro-gold)',
                color: 'var(--gold-btn-text)',
              }}
            >
              <GoldIcon name="seal" size={15} color="var(--gold-btn-text)" />
              <span>엔딩 코드 입력</span>
            </button>
          </div>
        </div>

        {/* =========================================================
            공개 무대 정보: 결말을 보지 않아도 읽을 수 있는 이 장의 배경
           ========================================================= */}
        <div className="pt-6 border-t border-[var(--rule-outer)] space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <span
                className="block text-xs font-bold"
                style={{ fontFamily: 'var(--font-ui)', color: ch.colorHex }}
              >
                ✦ {ch.labelKo}의 무대
              </span>
              <h4
                className="text-[19px] font-bold"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-starlight)' }}
              >
                {ch.stageSummary}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToWorldviewTab('도감')}
              className="press px-3.5 min-h-[44px] md:min-h-0 py-2 text-[13px] md:text-xs font-semibold single-rule bg-[var(--bg-abyss)] cursor-pointer"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--silver-blue)' }}
            >
              세계관 도감 ↗
            </button>
          </div>

          {/* 한눈에 보는 사실: 무대 지역 · 결말 · 제작 상태 */}
          <dl
            className="grid grid-cols-1 sm:grid-cols-3 single-rule bg-[var(--bg-abyss)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule-outer)] text-sm"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            <div className="p-3.5">
              <dt className="text-xs text-[var(--text-dim)] mb-0.5">무대 지역</dt>
              <dd className="font-semibold text-[var(--text-starlight)]">{ch.regions}</dd>
            </div>
            <div className="p-3.5">
              <dt className="text-xs text-[var(--text-dim)] mb-0.5">결말</dt>
              <dd className="font-semibold text-[var(--text-starlight)]">
                모두 {ch.endings.length}가지
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-xs text-[var(--text-dim)] mb-0.5">제작 상태</dt>
              <dd className="font-semibold text-[var(--text-starlight)]">{ch.productionStatus}</dd>
            </div>
          </dl>

          <p className="manuscript-measure text-[16px] leading-[1.8]" style={{ fontFamily: 'var(--font-body)' }}>
            <TermText text={ch.shortIntro} reachedChapter={reachedChapter} />
          </p>

          {/* 무대가 되는 나라 */}
          {stageNations.length > 0 && (
            <div className="space-y-3">
              <h5
                className="text-sm font-bold text-[var(--text-dim)]"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                무대가 되는 곳 ({stageNations.length})
              </h5>
              <div
                className={`grid grid-cols-1 gap-4 ${stageNations.length > 1 ? 'lg:grid-cols-2' : ''}`}
              >
                {stageNations.map((nation) => (
                  <article
                    key={nation.id}
                    className="p-5 single-rule bg-[var(--bg-abyss)] space-y-3"
                    style={{ borderLeft: `3px solid ${ch.colorHex}` }}
                  >
                    <header className="space-y-0.5">
                      <strong
                        className="block text-[18px] text-[var(--text-starlight)]"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {nation.name}
                      </strong>
                    </header>

                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]" style={{ fontFamily: 'var(--font-ui)' }}>
                      <dt className="text-[var(--text-dim)]">위치</dt>
                      <dd className="text-[var(--text-starlight)]">{nation.regionGroup}</dd>
                      {!isPendingText(nation.polity) && (
                        <>
                          <dt className="text-[var(--text-dim)]">체제</dt>
                          <dd className="text-[var(--text-starlight)]">{nation.polity}</dd>
                        </>
                      )}
                    </dl>

                    <p className="text-[15px] leading-[1.75]" style={{ fontFamily: 'var(--font-body)' }}>
                      <TermText text={nation.overview} reachedChapter={reachedChapter} skipNationId={nation.id} />
                    </p>

                    {!isPendingText(nation.society) && (
                      <p className="text-[14px] leading-[1.7] text-[var(--text-starlight)]" style={{ fontFamily: 'var(--font-body)' }}>
                        <span className="text-xs font-bold text-[var(--text-dim)] mr-2" style={{ fontFamily: 'var(--font-ui)' }}>
                          사회
                        </span>
                        <TermText text={nation.society} reachedChapter={reachedChapter} skipNationId={nation.id} />
                      </p>
                    )}

                    {nation.landmarks.length > 0 && (
                      <ul className="pt-2 border-t border-[var(--rule-outer)] space-y-1.5 text-[13.5px]" style={{ fontFamily: 'var(--font-ui)' }}>
                        {nation.landmarks.map((lm) => (
                          <li key={lm.name} className="leading-relaxed">
                            <strong className="text-[var(--astro-gold)]">{lm.name}</strong>
                            <span className="text-[var(--text-dim)]"> · </span>
                            <span className="text-[var(--text-starlight)]">{lm.desc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 이 장에서 처음 나오는 용어 (마우스를 올리면 설명) */}
          {chapterTerms.length > 0 && (
            <div className="space-y-2.5">
              <h5
                className="text-sm font-bold text-[var(--text-dim)]"
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                이 장에서 처음 나오는 말 ({chapterTerms.length})
              </h5>
              <div className="flex flex-wrap gap-2" style={{ fontFamily: 'var(--font-ui)' }}>
                {chapterTerms.map((t) => (
                  <span key={t.term} className="px-3 py-1.5 text-[13px] single-rule bg-[var(--bg-abyss)]">
                    <TermText text={t.term} reachedChapter={reachedChapter} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* =========================================================
          1. 첫 번째 묶음 (언제나 먼저 온다): 중심 장의 연대기
             - 상태 A (중심 1): 제1장 (해제된 본문 또는 엔딩 코드 열람)
             - 상태 B (중심 2): 제2장 마법의 아늑한 고향 (봉인된 장 화면)
         ========================================================= */}
      <section
        key={`chronicle-${focusCh.id}-${focusCh.chronicleStatus}`}
        className="astrolabe-box bg-[var(--bg-box)] p-6 md:p-8 animate-subview-enter"
      >
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b-2"
          style={{ borderColor: focusCh.colorHex }}
        >
          <div className="flex items-center gap-3.5">
            <WaxSeal
              chapterId={focusCh.id}
              state={focusCh.chronicleStatus === '해제됨' ? 'unlocked' : 'sealed'}
              size={50}
            />
            <div>
              <h1
                className="text-[24px] sm:text-[28px] md:text-[32px] font-bold flex flex-wrap items-center gap-x-3 gap-y-1"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                <span>
                  {focusCh.labelKo} 「{focusCh.title}」
                </span>
                {focusCh.provisionalTitle && <span className="provisional-chip">가제</span>}
              </h1>
            </div>
          </div>

          <span
            className="px-3 py-1 text-xs font-bold single-rule self-start sm:self-auto"
            style={{
              fontFamily: 'var(--font-ui)',
              backgroundColor:
                focusCh.chronicleStatus === '해제됨' ? focusCh.colorHex : 'var(--bg-abyss)',
              color:
                focusCh.chronicleStatus === '해제됨' ? '#070a1c' : 'var(--vermilion)',
              borderColor: focusCh.colorHex,
            }}
          >
            {focusCh.chronicleStatus === '해제됨' ? '✦ 봉인 해제됨' : '✧ 엔딩 코드 봉인됨'}
          </span>
        </div>

        {hasChronicle(focusCh) ? renderUnlockedChapterContent(focusCh) : renderLockedChapterContent(focusCh)}
      </section>

      {/* =========================================================
          2. 이전 장의 연대기 묶음: '앞선 장의 연대기'로 아래에 접어 둠 (규칙 1)
         ========================================================= */}
      {focusChapter > 1 && !isOpen(access, 1) && (
        <UnopenedNote
          chapters={chapters.filter((c) => c.num < focusChapter && chapterState(access, c.num) === 'enterable')}
          what="연대기는"
          onEnter={onEnterChapter}
        />
      )}
      {focusChapter > 1 && isOpen(access, 1) && (
        <section className="double-rule bg-[var(--bg-abyss)] p-5 md:p-6">
          <button
            type="button"
            onClick={() => setPrevChronicleExpanded(!prevChronicleExpanded)}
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
                앞선 장의 연대기 — {chapter1.labelKo} · {chapter1.title}
                {chapter1.chronicleStatus === '해제됨' ? ' (봉인 해제됨)' : ''}
              </strong>
            </div>
            <span
              className="text-xs font-semibold px-2.5 py-1 single-rule bg-[var(--bg-box)]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--silver-blue)' }}
            >
              {prevChronicleExpanded ? '접기 ▴' : '펼치기 ▾'}
            </span>
          </button>

          {prevChronicleExpanded && (
            <div className="mt-6 pt-6 border-t border-[var(--rule-outer)] animate-unfurl">
              {/* 제1장의 결말을 보지 않았다면 줄거리 대신 봉인 화면을 보여 준다 */}
              {hasChronicle(chapter1)
                ? renderUnlockedChapterContent(chapter1)
                : renderLockedChapterContent(chapter1)}
            </div>
          )}
        </section>
      )}

      {/* =========================================================
          3. 장 목록 (제목과 지역은 모두에게 보이고, 도달한 장에만 '읽기' 표시)
         ========================================================= */}
      <section className="double-rule bg-[var(--bg-box)] p-6">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-3 mb-3">
          <h2 className="text-[22px] font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
            전체 장 목차
          </h2>
        </div>

        <div className="space-y-1.5">
          {chapters.map((ch) => {
            const isFocus = ch.num === focusChapter;
            const state = chapterState(access, ch.num);
            const isReached = state === 'open';
            return (
              <div
                key={ch.id}
                data-active={isFocus ? 'true' : 'false'}
                className="lucent-track grid grid-cols-[auto_minmax(0,1fr)] md:flex md:flex-wrap md:items-center md:justify-between gap-x-3 gap-y-1.5 py-3 px-4 md:ml-[var(--arc)]"
                style={
                  {
                    '--track-color': ch.colorHex,
                    // 표지의 원판 휠처럼, 중심 장에서 멀어질수록 왼쪽으로 물러난다
                    '--arc': `${Math.max(0, 40 - Math.min(40, (ch.num - focusChapter) ** 2 * 4))}px`,
                  } as React.CSSProperties
                }
              >
                <div className="flex items-center gap-2 md:gap-3 self-start md:self-auto pt-0.5 md:pt-0">
                  <span className="lucent-track-no text-[20px] w-8 whitespace-nowrap">
                    {String(ch.num).padStart(2, '0')}
                  </span>
                  <span
                    className="w-6 text-lg font-semibold whitespace-nowrap"
                    style={{ fontFamily: 'var(--font-roman)', color: ch.colorHex }}
                  >
                    {ch.roman}
                  </span>
                </div>
                <div className="min-w-0 md:flex-1">
                  <strong
                    className="block md:inline text-[16px] md:text-base font-bold leading-snug"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {ch.title}
                  </strong>
                  <span className="block md:inline text-xs text-[var(--text-dim)] md:ml-2 mt-0.5 md:mt-0">
                    {ch.regions}
                  </span>
                </div>

                <div
                  className="col-start-2 flex items-center gap-x-3 md:gap-x-4 gap-y-0 flex-wrap text-[13px] md:text-xs"
                  style={{ fontFamily: 'var(--font-ui)' }}
                >
                  <span className="text-[var(--text-dim)]">{ch.productionStatus}</span>
                  {isReached && (
                    <button
                      type="button"
                      onClick={() => onChangeFocusChapter(ch.num)}
                      className="press inline-flex items-center min-h-[36px] md:min-h-0 font-bold underline cursor-pointer"
                      style={{ color: ch.colorHex }}
                    >
                      읽기
                    </button>
                  )}
                  {state === 'enterable' && (
                    <button
                      type="button"
                      onClick={() => onEnterChapter(ch.num)}
                      className="press inline-flex items-center min-h-[36px] md:min-h-0 font-bold underline cursor-pointer"
                      style={{ color: 'var(--silver-blue)' }}
                    >
                      펼치기
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
