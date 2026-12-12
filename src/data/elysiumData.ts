export type ChapterId = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII' | 'END';

export interface EndingSlotData {
  id: string;
  code: string;
  title: string;
  summary: string;
  dateUnlocked?: string;
  unlocked: boolean;
  hint: string;
}

export interface ChapterData {
  id: ChapterId;
  num: number; // 1 ~ 9 (종장 = 9)
  roman: string;
  labelKo: string; // '제1장' ~ '종장'
  title: string;
  /** 제목이 아직 정해지지 않아 임시로 붙인 이름이면 true (화면에 '가제' 표시) */
  provisionalTitle?: boolean;
  latinSubtitle: string;
  regions: string;
  colorHex: string;
  productionStatus: '제작 중' | '준비 중';
  chronicleStatus: '봉인됨' | '해제됨' | '준비 중' | '조건 미달';
  shortIntro: string;
  stageSummary: string;
  endings: EndingSlotData[];
}

export const CHAPTER_COLORS: Record<
  ChapterId,
  { hex: string; mapHex: string; name: string; roman: string; num: number; labelKo: string }
> = {
  I: { hex: '#9ac3df', mapHex: '#9ED7FF', name: '설국 창백성', roman: 'Ⅰ', num: 1, labelKo: '제1장' },
  II: { hex: '#b19adf', mapHex: '#C4A7FF', name: '비전 자수정성', roman: 'Ⅱ', num: 2, labelKo: '제2장' },
  III: { hex: '#c8ccd8', mapHex: '#E3E6F2', name: '잿빛 백골성', roman: 'Ⅲ', num: 3, labelKo: '제3장' },
  IV: { hex: '#98deb9', mapHex: '#86F0B8', name: '수해 취록성', roman: 'Ⅳ', num: 4, labelKo: '제4장' },
  V: { hex: '#d89adf', mapHex: '#F49CFF', name: '거울 자홍성', roman: 'Ⅴ', num: 5, labelKo: '제5장' },
  VI: { hex: '#73b7d3', mapHex: '#3FC6FF', name: '항로 청록성', roman: 'Ⅵ', num: 6, labelKo: '제6장' },
  VII: { hex: '#dfac9a', mapHex: '#FF9E7D', name: '태엽 황동성', roman: 'Ⅶ', num: 7, labelKo: '제7장' },
  VIII: { hex: '#dbc58f', mapHex: '#FFD36B', name: '사막 호박성', roman: 'Ⅷ', num: 8, labelKo: '제8장' },
  END: { hex: '#d57990', mapHex: '#FF4F7B', name: '진리 심홍성', roman: '終', num: 9, labelKo: '종장' },
};


/** 전체 장 수 (종장 포함) */
export const CHAPTER_COUNT = 9;

export const INITIAL_CHAPTERS: ChapterData[] = [
  {
    id: 'I',
    num: 1,
    roman: 'Ⅰ',
    labelKo: '제1장',
    title: '설국의 방벽',
    latinSubtitle: 'PROPUGNACULUM NIVIS',
    regions: '나로드나야 왕국 · 스론하임 · 스론하임 전선',
    colorHex: '#9ac3df',
    productionStatus: '제작 중',
    chronicleStatus: '봉인됨',
    shortIntro:
      '국경 요새 도시 노보세베르니에서 스론하임의 심층 갱도를 지나 스론하임 전선의 공방전까지. 북방 정벌을 노리는 드레드 군단, 그리고 북부 지하에서 꿈틀거리는 침식체에 맞서는 북부의 싸움.',
    stageSummary:
      '차리나가 다스리는 페룬인의 왕국 나로드나야, 「침략자의 무덤」이라 불리는 드워프 지하 국가 스론하임, 드레드 잔당과 언데드가 흘러드는 스론하임 전선',
    endings: [
      {
        id: 'ch1-end1',
        code: 'N1-RETREAT-2Z2C',
        title: '결말 Ⅰ · 무너진 관문',
        summary:
          '공방전에서 관문이 함락되었습니다. 피난민을 이끌고 탈출했고, 북부는 최북단 요새에서 버티고 있습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '공방전에서 관문을 지켜 내지 못했을 때 다다르는 결말입니다.',
      },
      {
        id: 'ch1-end2',
        code: 'N1-SILENCE-LYF2',
        title: '결말 Ⅱ · 침묵의 서약',
        summary:
          '3막에서 교단의 밀명에 협조해 벽화 기록과 룬 파편을 불태우거나 넘겼습니다. 북부는 지켜 냈지만 진실은 묻혔고, 교단의 신임을 얻었습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '3막에서 대주교 마르코바가 받은 밀명에 협조하면 다다르는 결말입니다.',
      },
      {
        id: 'ch1-end3',
        code: 'N1-WYRM-ETPS',
        title: '결말 Ⅲ · 용이 지켜본 겨울',
        summary:
          '즈메이의 시험을 통과하고, 교단의 밀명에는 협조하지 않았습니다. 공방전에 즈메이가 끼어들어 전세를 뒤집었습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '즈메이의 시험을 통과하고, 교단의 밀명에는 협조하지 마세요.',
      },
      {
        id: 'ch1-end4',
        code: 'N1-ASHEN-XASY',
        title: '결말 Ⅳ · 재가 된 승리',
        summary:
          '공방전에서 승리했지만, 동맹은 끝내 맺어지지 못했거나 함께 싸운 주요 동료를 둘 이상 잃었습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '공방전에서 이기더라도, 동맹이 무산되거나 주요 동료를 둘 이상 잃으면 다다르는 결말입니다.',
      },
      {
        id: 'ch1-end5',
        code: 'N1-BASTION-6F3S',
        title: '결말 Ⅴ · 설국의 방벽',
        summary:
          '아나스타샤와 스론하임의 동맹을 성사시키고, 심층 유적의 기록을 지켜 낸 채 공방전에서 승리했습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '공방전 전에 아나스타샤와 스론하임의 동맹을 성사시키고, 유적의 기록을 지켜 낸 채 승리하세요.',
      },
    ],
  },
  {
    id: 'II',
    num: 2,
    roman: 'Ⅱ',
    labelKo: '제2장',
    title: '마법의 아늑한 고향',
    latinSubtitle: 'PATRIA ARCANORUM',
    regions: '알테리온 공국 · 수도 루멘타르',
    colorHex: '#b19adf',
    productionStatus: '제작 중',
    chronicleStatus: '봉인됨',
    // 제2장 입장 링크로 바로 온 사람도 읽으므로, 제1장의 사건은 넣지 않는다
    shortIntro:
      '마법의 성지 알테리온의 수도 루멘타르. 대륙 최대의 마법 축제 아르카나 토너먼트를 앞두고, 아카데미와 세 마탑, 후원 가문이 저마다의 셈으로 들썩입니다. 내기와 후원금을 든 클레베르 사람들이 몰려들고, 해독할 수 없는 고대 룬 파편이 학자들 손에 들어왔다는 소문이 돕니다.',
    stageSummary:
      '세계에서 가장 오래된 마법 학문의 나라 알테리온 공국의 수도 루멘타르, 그리고 향락을 좇아 그곳으로 몰려드는 클레베르 제국 사람들',
    // 엔딩 코드 · 이름 · 조건은 제2장 엔딩탭 기준. 요약은 결말을 본 뒤에만, 힌트는 그 전에 보인다
    endings: [
      {
        id: 'ch2-end1',
        code: 'N2-UNLIT-JKCZ',
        title: '결말 Ⅰ · 꺼진 등불',
        summary:
          '지하의 결전에서 졌습니다. 로이렌은 침식 속으로 무너졌고, 마탑주들이 지하로 가는 길을 봉인했습니다. 루멘타르는 살아남았지만, 그 밤 도시의 하늘에서 마법의 빛이 꺼졌습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '지하의 결전에서 지거나, 로이렌의 편에 섰을 때 다다르는 결말입니다.',
      },
      {
        id: 'ch2-end2',
        code: 'N2-SEALED-ZR8F',
        title: '결말 Ⅱ · 봉인된 서고',
        summary:
          '결전에서 이겼지만, 추기경 마리아의 제안을 받아들여 니콜레타의 목록과 사본, 금서관 기록을 교단에 넘겼습니다. 금서관은 교단의 인장으로 봉해졌고, 포스의 탑 현판에는 「진리의 탑」이라는 이름이 새로 덧칠되었습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '3막에서 추기경 마리아의 제안에 협조하면 다다르는 결말입니다.',
      },
      {
        id: 'ch2-end3',
        code: 'N2-SIREN-RV3E',
        title: '결말 Ⅲ · 물의 마탑이 지켜본 밤',
        summary:
          '4막에서 아델하이트를 설득해 길을 열었습니다. 결전의 고비에 그녀의 물의 결계가 침식을 막아 냈고, 오십 년 동안 말을 아껴 온 세이렌은 오랜 벗의 마지막 곁을 지켰습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '4막에서 아델하이트를 설득하고, 마리아의 제안에는 협조하지 마세요.',
      },
      {
        id: 'ch2-end4',
        code: 'N2-TOLL-BWDW',
        title: '결말 Ⅳ · 값비싼 축제',
        summary:
          '결전에서 이겨 루멘타르를 지켰지만, 결승에서 졌거나 함께 싸운 동료를 둘 이상 잃었습니다. 토너먼트는 축포 한 번 없이 막을 내렸고, 은빛 등불의 벽에는 우승자의 초상 대신 빈 액자가 걸렸습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '결전에서 이기더라도, 결승에서 지거나 동료를 둘 이상 잃으면 다다르는 결말입니다.',
      },
      {
        id: 'ch2-end5',
        code: 'N2-HEARTH-SSHV',
        title: '결말 Ⅴ · 마법의 아늑한 고향',
        summary:
          '결승과 결전에서 모두 이겼습니다. 하늘의 빛은 몇십 년 전처럼 옅어졌지만, 은빛 등불의 벽에는 올해의 우승자로 주인공의 초상이 걸렸고, 며칠 뒤 클레베르 귀족의 초빙장이 날아들었습니다.',
        dateUnlocked: undefined,
        unlocked: false,
        hint: '결승에서 이기고, 마리아의 제안에 협조하지 않은 채 동료를 거의 잃지 않고 결전에서 승리하세요.',
      },
    ],
  },
  {
    id: 'III',
    num: 3,
    roman: 'Ⅲ',
    labelKo: '제3장',
    title: '썩어가는 시체 위 번영',
    latinSubtitle: 'FLORES IN CINERE',
    regions: '슈레이드 왕국',
    colorHex: '#c8ccd8',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '대대로 찬탈의 역사가 이어진 오래된 왕국 슈레이드. 옛 문명의 잔해 위에 세운 수도 아래로, 찬탈의 희생자를 묻어 온 카타콤이 국경까지 뻗어 있고 네크로맨서들이 그 어둠에 숨어듭니다.',
    stageSummary: '언덕과 수양버들뿐인 평원 아래 거대한 카타콤을 품은 슈레이드 왕국',
    endings: [
      {
        id: 'ch3-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제3장이 공개되면 이곳에 단서가 적힙니다.',
      },
      {
        id: 'ch3-end2',
        code: '',
        title: '결말 Ⅱ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제3장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'IV',
    num: 4,
    roman: 'Ⅳ',
    labelKo: '제4장',
    title: '짐승을 쫓는 그림자',
    latinSubtitle: 'UMBRA VENATORIS',
    regions: '스트리고이 왕국 · 아벤티노 왕국 · 테나브리스 수인 연합',
    colorHex: '#98deb9',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '돌아올 수 없는 땅이라 불리는 흡혈족의 나라 스트리고이, 엘프와 인간이 대삼림의 나무 위에서 함께 사는 아벤티노, 해가 지면 전혀 다른 얼굴을 드러내는 테나브리스의 숲.',
    stageSummary:
      '흡혈족이 세운 스트리고이 왕국, 대해협 왼쪽 해안 대삼림의 아벤티노 왕국, 수인 부족들의 테나브리스 수인 연합',
    endings: [
      {
        id: 'ch4-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제4장이 공개되면 이곳에 단서가 적힙니다.',
      },
      {
        id: 'ch4-end2',
        code: '',
        title: '결말 Ⅱ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제4장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'V',
    num: 5,
    roman: 'Ⅴ',
    labelKo: '제5장',
    title: '붉은 여왕의 체스판',
    provisionalTitle: true,
    latinSubtitle: 'SCACCARIUM REGINAE RUBRAE',
    regions: '루미나리아 왕국',
    colorHex: '#d89adf',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '대륙 서남쪽 끝 반도, 붉은 여왕이 다스리는 루미나리아. 모든 이가 체스 기물의 계급을 달고 「위대한 게임」을 벌이며, 판의 제8열에 닿은 자만이 절대권력을 얻습니다.',
    stageSummary: '대륙 서남쪽 끝 반도의 루미나리아 왕국. 체스 기물 계급제와 끝없는 경쟁의 나라입니다.',
    endings: [
      {
        id: 'ch5-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제5장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'VI',
    num: 6,
    roman: 'Ⅵ',
    labelKo: '제6장',
    title: '절망과 희망의 항로',
    latinSubtitle: 'CURSUS SPEI ET ABYSSI',
    regions: '메르카토르 콘페라템 · 퀴리날레 · 엘데',
    colorHex: '#73b7d3',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '주판 소리가 끊이지 않는 무역 공동체 메르카토르, 거인을 피해 바다 위에 도시를 세운 퀴리날레, 그리고 아무도 오르지 못하는 저주받은 성지 아토스 성산을 품은 엘데까지 이어지는 항로.',
    stageSummary: '해안무역 공동체 메르카토르 콘페라템, 바다 위 도시의 퀴리날레 왕국, 저주받은 성산을 품은 엘데 왕국',
    endings: [
      {
        id: 'ch6-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제6장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'VII',
    num: 7,
    roman: 'Ⅶ',
    labelKo: '제7장',
    title: '거짓으로 빚어낸 평화',
    latinSubtitle: 'PAX EX MENDACIO',
    regions: '세겐란트 · 베르니게로데 · 베를란트',
    colorHex: '#dfac9a',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '전쟁 없는 100년을 자축하는 세 나라의 동맹. 그러나 세겐란트와 그로스바익셀은 언제 다시 터질지 모르는 평화 속에 있고, 베르니게로데의 동부는 군벌과 무정부 지대로 쪼개져 있습니다.',
    stageSummary:
      '철혈왕 루드베르트의 베를란트, 그 북동쪽의 세겐란트 기사단국과 그로스바익셀, 남서쪽의 베르니게로데 왕국이 맺은 3국 동맹',
    endings: [
      {
        id: 'ch7-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제7장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'VIII',
    num: 8,
    roman: 'Ⅷ',
    labelKo: '제8장',
    title: '황금으로 도색된 허황',
    latinSubtitle: 'VANITAS DEAURATA',
    regions: '케티르 술탄국 · 산타포르코',
    colorHex: '#dbc58f',
    productionStatus: '준비 중',
    chronicleStatus: '준비 중',
    shortIntro:
      '한때 고대제국에 버금가던 사막의 패자 케티르. 폭정과 부패로 저문 술탄국을 술탄 쉴레이만이 다잡으려 애쓰는 사이, 클레베르 남쪽의 산타포르코는 망자의 날 「로쏘 축제」를 엽니다.',
    stageSummary: '몰락한 사막 대제국 케티르 술탄국과, 클레베르 남쪽 사막과 평원 사이의 산타포르코',
    endings: [
      {
        id: 'ch8-end1',
        code: '',
        title: '결말 Ⅰ · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '제8장이 공개되면 이곳에 단서가 적힙니다.',
      },
    ],
  },
  {
    id: 'END',
    num: 9,
    roman: '終',
    labelKo: '종장',
    title: '진리의 이름으로',
    latinSubtitle: 'IN NOMINE VERITATIS',
    regions: '엘타카리스 제국 · 멜리디아 교황령',
    colorHex: '#d57990',
    productionStatus: '준비 중',
    chronicleStatus: '조건 미달',
    shortIntro:
      '여덟 장의 봉인이 모두 깨어질 때 비로소 열리는 마지막 장. 남쪽의 천년제국 엘타카리스와 멜리디아 교황령, 그리고 멘다시움 교단이 섬기는 「진리」의 진짜 얼굴.',
    stageSummary: '남쪽의 천년제국 엘타카리스와, 그 안의 멘다시움 교단 멜리디아 교황령',
    endings: [
      {
        id: 'chend-1',
        code: '',
        title: '진결말 · 기록 준비 중',
        summary: '기록 준비 중입니다.',
        unlocked: false,
        hint: '여덟 장의 결말 증표를 모두 모은 뒤 열립니다.',
      },
    ],
  },
];

export interface MapNationData {
  id: string;
  name: string;
  /** 지도 위 이름표에 쓰는 짧은 이름 (없으면 name) */
  mapLabel?: string;
  latinName: string;
  /** 대륙 안의 위치 (예: '북부', '서대륙', '동대륙 중앙', '남부') */
  regionGroup: string;
  chapterId: ChapterId;
  chapterNum: number;
  polity: string;
  oneLine: string;
  /** 지도 표식 좌표 (viewBox 1024 × 768, src/data/worldMap.ts 와 같은 기준) */
  x: number;
  y: number;
  epigraphQuote?: string;
  epigraphAuthor?: string;
  overview: string;
  society: string;
  landmarks: { name: string; desc: string }[];
  /** 이 나라만의 문화 · 제도 · 역사 (백과에 따로 두지 않고 나라 문서에 모은다) */
  customs?: { name: string; desc: string }[];
  /** 이 나라의 역사 속 인물 */
  figures?: { name: string; desc: string }[];
  /** 인물 칸의 제목 (기본 '인물') */
  figuresLabel?: string;
  sealedRecordTitle: string;
  sealedRequirement: string;
  sealedContent: string;
}

/*
  지리 기준 (키워드북·마스터프롬프트, 지도 배치는 제작자 지정)
  - 대륙 이름은 엘리시움. 대륙은 대해협을 경계로 지도 왼쪽(서쪽)의 서대륙과 오른쪽(동쪽)의 동대륙으로 나뉜다.
  - 북부: 나로드나야(북부 설원), 스론하임(북서부 설원, 「침략자의 무덤」), 그 너머 스론하임 전선.
  - 서대륙: 대륙 가장 서쪽의 엘데(아토스 성산), 엘데 남동쪽의 슈레이드, 슈레이드 옆 알테리온, 북부의 퀴리날레,
    대해협 왼쪽 해안의 대삼림 아벤티노, 그 위 산악의 스트리고이, 그 아래 테나브리스, 대해협을 쥔 클레베르(대륙 정중앙).
  - 동대륙: 북부 바로 아래 엘타카리스(영내에 멜리디아 교황령), 그 아래 베를란트, 북동쪽 세겐란트(그로스바익셀),
    남서쪽 베르니게로데, 세겐란트 앞바다의 섬 메르카토르(키워드북은 '서부'로 적음 — 지도 위치는 제작자 지정대로 둠).
  - 남부: 케티르, 클레베르 아래 산타포르코, 서남쪽 끝 반도 루미나리아.
*/
export const MAP_NATIONS: MapNationData[] = [
  // ───────────── 제1장 · 북부 ─────────────
  {
    id: 'narodnaya',
    name: '나로드나야 왕국',
    latinName: 'REGNUM NARODNAYA',
    regionGroup: '북부 설원',
    chapterId: 'I',
    chapterNum: 1,
    polity: '차르 전제 군주정 · 현 군주 차리나 아나스타샤',
    oneLine: '북부 설원의 페룬인 왕국. 별칭은 스레드니예 제믈랴입니다.',
    x: 459,
    y: 137,
    overview:
      '다닐 넵스키가 통일하고, 알렉산드르 다닐로비치가 이끈 요새화 정책으로 공업과 조병창이 극도로 발달한 나라입니다. 군주의 칭호는 차르(여성 군주는 차리나)이며, 지금은 26세의 젊은 차리나 아나스타샤가 다스립니다. 스론하임 전선과 맞닿아 언데드와 드레드 잔당이 끊이지 않기에, 시체를 태우는 불 마법이 대륙 최고 수준입니다.',
    society:
      '차르와 귀족의 피비린내 나는 암투, 부패한 관료, 고의식파를 둘러싼 종파 갈등이 얽혀 있습니다. 멘다시움 교단이 북부의 신앙을 장악하고 이단을 감시·심판하며, 고의식파를 탄압합니다.',
    landmarks: [
      { name: '노보세베르니', desc: '국경 요새 도시. 모험가들이 길드에 이름을 올리는 곳입니다. 바실리의 아버지는 노보세베르니 전투의 영웅입니다.' },
      { name: '하얀 까마귀', desc: '바실리가 마스터로 있는 노보세베르니의 소길드.' },
      { name: '성 돈스코이 대성당', desc: '나로드나야 대주교 마르코바가 이끄는 대성당.' },
    ],
    customs: [
      { name: '차르 · 차리나', desc: '나로드나야 군주의 칭호. 여성 군주는 차리나라 부릅니다.' },
      { name: '스레드니예 제믈랴', desc: '나로드나야를 부르는 별칭.' },
      { name: '고의식파', desc: '멘다시움 교단의 탄압을 받는 나로드나야의 종파. 종파 갈등의 중심에 있으며, 조야가 고의식파 레지스탕스를 이끕니다.' },
    ],
    figuresLabel: '과거 인물',
    figures: [
      { name: '다닐 넵스키', desc: '나로드나야를 통일한 인물.' },
      { name: '알렉산드르 다닐로비치', desc: '요새화 정책을 주도해 나로드나야의 공업과 조병창을 크게 일으킨 인물.' },
    ],
    sealedRecordTitle: '교황청 밀명 사본',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedContent:
      '[제1장 결말 포함] 대주교 마르코바에게 내려온 교황청의 밀명은 하나였습니다. 심층 유적의 기록을 불태울 것.',
  },
  {
    id: 'thronheim',
    name: '스론하임',
    latinName: 'THRONHEIM',
    regionGroup: '북서부 설원',
    chapterId: 'I',
    chapterNum: 1,
    polity: '드워프의 지하 국가',
    oneLine: '북서부 설원의 드워프 지하 국가, 「침략자의 무덤」.',
    x: 337,
    y: 94,
    overview:
      '최북단 산악·동굴 요새에 행정이 모여 있는 드워프의 나라입니다. 드워프는 어린아이 같은 키에 한 사람 한 사람이 기사급 무력을 지닌 전투 민족이며, 광업·제조·마석 세공의 달인으로 대륙 최고급 무기와 장구를 만듭니다.',
    society:
      '식용 고기용 박쥐를 기릅니다. 외곽 설원에는 괴물이 들끓지만, 교역로만큼은 철저히 지켜집니다.',
    landmarks: [
      { name: '심층 갱도', desc: '스론하임 깊은 곳의 갱도. 그 아래에 고대 유적이 잠들어 있습니다.' },
    ],
    customs: [
      { name: '침략자의 무덤', desc: '스론하임을 부르는 별칭.' },
      { name: '고기용 박쥐', desc: '스론하임에서 식용으로 기르는 박쥐.' },
    ],
    sealedRecordTitle: '심층 유적 벽화 기록',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedContent:
      '[제1장 결말 포함] 심층 유적의 벽화에는 판금 갑옷의 기사 열 명이 거대한 용의 모습을 한 전쟁의 신 브륜과 맞서 싸우는 장면이 새겨져 있습니다. 경전과 달리 그 자리에 「진리」는 없고, 기사도 교단 정설이 말하는 열둘보다 둘이 적습니다. 프레이야가 읽어 낸 것은 고대 룬의 일부뿐이며, 나머지 파편은 마법의 성지 알테리온에서나 풀릴 것입니다.',
  },
  {
    id: 'dread-front',
    name: '스론하임 전선',
    mapLabel: '스론하임 전선',
    latinName: 'LIMES THRONHEIMENSIS',
    regionGroup: '북방',
    chapterId: 'I',
    chapterNum: 1,
    polity: '전선 · 드레드 군단의 진로',
    oneLine: '그 너머에서 드레드 잔당과 언데드가 끊임없이 흘러드는 북방의 전선.',
    x: 310,
    y: 42,
    overview:
      '드레드 군단은 죄업의 신 「페카톤」이 창조한 고차원 지성체이자 불사의 죄인들로, 엘리시움 북방 정벌과 학살만을 목표로 움직입니다. 드레드 퀸을 정점으로 드레드 리치와 혈갑 기사단, 선봉장이 군세를 이끕니다.',
    society:
      '포로가 되면 저주 각인을 터뜨려 스스로 목숨을 끊는 광신 집단이라, 사로잡아 심문하기가 거의 불가능합니다.',
    landmarks: [],
    customs: [
      { name: '저주 각인', desc: '드레드가 포로가 되면 터뜨려 스스로 목숨을 끊는 각인.' },
    ],
    sealedRecordTitle: '드레드 정찰병의 침묵',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedContent:
      '[제1장 결말 포함] 드레드는 왜 하필 북방으로 오는 것일까요. 사로잡힌 정찰병은 스스로 목숨을 끊었습니다. 사라진 시체들은 지하의 무언가를 캐 가는 데 쓰일 참이었습니다. 공방전 끝에 말라카이는 「너희가 섬기는 진리가 무엇을 삼켰는지 아느냐」는 말만 남기고 소멸했습니다.',
  },

  // ───────────── 제2장 · 대륙 중앙 ─────────────
  {
    id: 'alterion',
    name: '알테리온 공국',
    latinName: 'DUCATUS ALTERION',
    regionGroup: '서대륙 내륙',
    chapterId: 'II',
    chapterNum: 2,
    polity: '공국 · 수도 루멘타르',
    oneLine: '세계에서 가장 오래되고 거대한 마법 학문의 나라, 마법의 성지.',
    x: 345,
    y: 378,
    epigraphQuote: '「그 힘은 축복인 동시에 경계의 대상이다.」',
    epigraphAuthor: '엘타카리스의 한 외교관',
    overview:
      '천 년 전 고대제국이 흡혈족과 언데드를 막으려 세운 요새 도시에서 시작했습니다. 고대제국의 대마법사 루카렌 알테리우스가 이 도시를 중심으로 마법을 체계적으로 연구하기 시작했고, 수백 년 동안 인류의 보루 역할을 했습니다. 언데드가 밀려나고 흡혈족이 물러나자 크게 성장했으며, 고대제국이 멸망한 뒤 잠시 주춤했다가 독자적인 문화를 일구며 서대륙의 강국이 되었습니다.',
    society:
      '모든 마법사가 꿈꾸는 종착지입니다. 수도 루멘타르의 아카데미와 세 마탑이 마법 학문을 이끌고, 해마다 아르카나 토너먼트 철이면 대륙 곳곳에서 마법사와 관객, 상인이 몰려듭니다. 나라는 공작이 다스리지만, 공작은 궁 밖으로 좀처럼 나오지 않습니다. 요즘은 클레베르 사람들이 내기와 후원금을 들고 몰려와, 알테리온 사람들은 마법의 성지가 클레베르의 놀이터가 됐다며 불편해합니다.',
    landmarks: [
      { name: '루멘타르', desc: '알테리온의 수도. 배로 다니는 운하와 아치 다리가 도시를 가로지르고, 하늘에는 마법의 빛이 일렁입니다. 토너먼트 철이면 대륙 곳곳의 마법사와 관객, 상인으로 북적입니다.' },
      { name: '아카데미', desc: '루멘타르의 마법 학문 기관으로, 정식 이름은 스투디움 알테리움입니다. 루카렌 알테리우스가 시작한 체계적인 마법 연구가 그 기원이며, 아르카나 토너먼트를 주최합니다. 수장은 대마법관 로이렌입니다. 외부인도 청강할 수 있고, 학생은 검은 로브를 입습니다. 귀족 자제만 받는 클레베르의 궁정 학교와 달리 평민 장학생도 있습니다.' },
      { name: '금서관', desc: '아카데미의 서고. 사서장 오틸리에가 열쇠를 쥐고 지키며, 서고 조수 니콜레타가 일합니다.' },
      { name: '세 마탑', desc: '루멘타르에서 가장 오래된 세 탑으로, 요새 시절의 세 축(언데드를 태우던 불, 흡혈족과 언데드를 막던 빛, 강과 도시를 지키던 물의 방벽)에서 비롯되었습니다. 불의 푸에고의 탑은 마르첼로, 물의 메르의 탑은 아델하이트, 빛의 포스의 탑은 일라리아가 이끕니다. 탑 이름은 그 권능의 주인인 옛 신들의 이름입니다. 빛의 탑은 교단의 압력으로 공식 이름이 「진리의 탑」으로 바뀌었지만, 일라리아는 옛 이름을 고집합니다. 나머지 계통은 아카데미 본관 학과에서 가르칩니다.' },
      { name: '먼 땅의 마탑', desc: '마탑은 루멘타르에만 있지 않습니다. 북부 설원의 얼음 마탑, 엘타카리스 남부의 번개 마탑, 메르카토르 콘페라템의 땅 마탑이 있다고 전해지지만, 루멘타르 사람들은 소문으로만 압니다.' },
      { name: '경기장', desc: '아르카나 토너먼트가 열리는 돌로 쌓은 거대한 원형 경기장. 경기장 결계가 출전자와 관중을 가릅니다.' },
      { name: '은빛 등불', desc: '엘프 엘로웬이 꾸리는 루멘타르의 여관. 토너먼트 철이면 온갖 소문이 모이고, 벽에는 역대 우승자의 초상이 걸려 있습니다.' },
      { name: '수로 지구', desc: '운하와 부두가 모인 루멘타르의 구역. 뱃사공들이 물 마법으로 배를 밉니다.' },
      { name: '모험가 길드 루멘타르 지부', desc: '접수원 엘제가 모험가 등록을 받는 길드 지부. 토너먼트 철이면 출전 신청서를 든 마법사들로 문 앞까지 북적입니다.' },
      { name: '지하 금지 구역', desc: '요새 시절의 유적과 수로가 남은 루멘타르의 땅 밑. 금지 구역으로 막혀 있습니다.' },
      { name: '하늘을 덮은 마법의 빛', desc: '알테리온의 지혜를 상징한다고들 하는 빛. 알테리온 사람들의 자랑입니다.' },
      { name: '대륙을 가로지르는 강의 발원지', desc: '대륙을 가로지르는 강이 이곳에서 흘러나옵니다.' },
    ],
    customs: [
      { name: '아르카나 토너먼트', desc: '해마다 루멘타르에서 열리는 대륙 최대의 마법 대회이자 축제. 예선, 본선 8강, 4강(준결승), 결승 순으로 겨룹니다. 마력을 쓰는 자라면 마검사나 마도구 사용자도 나설 수 있고, 마법이 없으면 길드가 빌려주는 룬 무기와 마도구로 출전합니다. 경기장 결계를 베거나 관중을 다치게 하면 실격입니다. 아카데미가 주최하고 대마법관 로이렌이 수석 심판을 맡으며, 작년 우승자는 시그룬입니다.' },
      { name: '학생 조합', desc: '학생들이 뽑은 학생 총장이 이끄는 조합. 수업을 빼먹은 교수에게 벌금을 물릴 수 있습니다.' },
    ],
    figuresLabel: '과거 인물',
    figures: [
      { name: '루카렌 알테리우스', desc: '고대제국의 대마법사. 훗날 알테리온이 되는 요새 도시를 주축으로 마법을 체계적으로 연구하기 시작했습니다.' },
    ],
    sealedRecordTitle: '금지 구역 아래',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedContent:
      '금지 구역 아래에는 요새 시절의 유적과 지하 수로, 그리고 검정과 남색으로 꿈틀거리는 침식체가 잠들어 있었습니다. 대마법관 로이렌은 공작에게서 「지하 수로 보수」 칙령을 받아 내 지하 공사를 벌였고, 토너먼트 결승을 의식을 완성할 자리로 삼았습니다. 하늘을 덮은 마법의 빛이 몇십 년 사이 눈에 띄게 짙어진 것도 그 의식 탓이었습니다. 공작가에 대대로 전해지던 「지하를 지켜라」라는 맹세가 무엇을 지키라는 뜻이었는지는 아직 아무도 단정하지 않습니다.',
  },
  {
    id: 'klever',
    name: '클레베르 제국',
    latinName: 'IMPERIUM KLEVERIANUM',
    regionGroup: '대륙 정중앙',
    chapterId: 'II',
    chapterNum: 2,
    polity: '황제 통치 · 대의회는 거수기로 전락',
    oneLine: '대해협과 대호수를 끼고, 대해협 통제권으로 막대한 부를 쌓은 향락의 제국.',
    x: 457,
    y: 508,
    epigraphQuote: '「클레베르에 와 보지 않은 이는 헛된 인생을 살았다.」',
    epigraphAuthor: '상인들의 자랑',
    overview:
      '황도 델로스는 대륙의 모든 상인과 모험가가 모이는, 세상의 모든 것이 모이는 대도시입니다. 대해협과 대호수 사이라 수운을 쥐기 좋고, 육지와 닿은 면이 서쪽뿐이라 지키기도 좋습니다. 건물은 모두 벽돌과 대리석이라 비 오는 날에도 비 한 방울 맞지 않고 도시 끝에서 끝까지 다닐 수 있습니다.',
    society:
      '실상은 철저한 신분제 국가입니다. 문서로 관리되는 계급이 자손 대대로 이어지고, 특별한 경우가 아니면 평생 신분에 묶입니다. 황제를 견제하던 대의회는 거수기가 된 지 오래이며, 모두가 향락에 젖어 아무도 문제를 고치려 하지 않습니다.',
    landmarks: [
      { name: '황도 델로스', desc: '대륙 각지의 사치품이 팔리는 중앙시장이 있는 대도시.' },
      { name: '델로스 대궁전', desc: '황실의 공식 거처. 궁 안에 인공 산과 폭포가 있고, 모든 기둥과 지붕이 도금되어 낮에 맨눈으로 보면 한동안 앞을 보기 어렵습니다.' },
      { name: '서쪽 3중 성벽', desc: '건축 이래 한 번도 함락되지 않은 난공불락의 성벽.' },
      { name: '전차경기장', desc: '델로스 시민이 청색파와 녹색파로 갈려 전차 경주를 응원하고 내기를 거는 곳.' },
    ],
    customs: [
      { name: '신분제', desc: '문서로 관리되는 계급이 자손 대대로 이어지며, 특별한 경우가 아니면 평생 신분에 묶입니다.' },
      { name: '대의회', desc: '황제를 견제하던 기구. 지금은 거수기로 전락했습니다.' },
      { name: '청색파', desc: '전차경기장의 두 파벌 가운데 하나. 대대로 전차 기수를 내는 가문들이 이끕니다. 응원과 내기 문화가 그대로 아르카나 토너먼트로 건너와, 관중석에 청색과 녹색 비단 깃발과 내기판이 섭니다. 올해 청색파 대표는 전차 기수 가문 출신의 궁정 마법사 알키오네입니다.' },
      { name: '녹색파', desc: '전차경기장의 두 파벌 가운데 하나. 청색파와 앙숙이며, 녹색파 귀족들도 토너먼트 출전자를 후원합니다. 귀족 유학생 크리세이스가 알키오네를 노골적으로 견제합니다. 응원단끼리 거리에서 소동을 벌이기도 해, 알테리온 학생들은 이를 못마땅해합니다.' },
      { name: '궁정 마법사', desc: '델로스 대궁전의 인공 산과 폭포, 도금은 알테리온 마법사들의 손으로 유지됩니다. 그래서 아르카나 토너먼트는 궁정 마법사를 사들이는 인재 시장이 되었고, 황실 대리인 환관 에우티키오스가 「사 올 마법사 명단」을 들고 다닙니다.' },
      { name: '세습 하인', desc: '신분이 대물림되는 클레베르에서 대대로 한 가문을 섬기는 하인. 목에 그 가문의 패를 겁니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },

  // ───────────── 제3장 ─────────────
  {
    id: 'schrade',
    name: '슈레이드 왕국',
    latinName: 'REGNUM SCHRADE',
    regionGroup: '서대륙 평원',
    chapterId: 'III',
    chapterNum: 3,
    polity: '왕국 · 대대로 찬탈의 역사',
    oneLine: '언덕과 수양버들뿐인 평원, 거대한 카타콤 위에 선 오래된 왕국.',
    x: 240,
    y: 378,
    overview:
      '역사가 오래된 왕국이며, 그 역사는 대대로 찬탈의 역사였습니다. 수도 슈레이드는 수많은 옛 문명의 건축물 위에 세운 일종의 ‘개선문’으로, 찬란했던 과거 문명의 잔재가 새 수도의 무게 아래 신음합니다. 땅의 진가는 지표 아래에 있습니다. 본래 갱도였다가 찬탈의 희생자를 묻는 데 쓰이며 커졌다고 전해지는 카타콤이, 수백 미터 깊이로 왕국 중심부터 국경까지 개미굴처럼 뻗어 있습니다.',
    society:
      '네크로맨서들의 천국이라 불립니다. 왕국은 군대 거의 전부를 네크로맨서 척결에 쏟아부어 간신히 체제를 유지하고 있습니다. 현지 경비병들은 밤에 밖에 나가거나 우물·땅굴에 함부로 들어가지 말라고 경고합니다.',
    landmarks: [
      { name: '수도 슈레이드', desc: '옛 문명의 건축물 위에 세운 개선문 같은 수도. 역사 유적은 감탄이 나올 만큼 아름답습니다.' },
      { name: '카타콤', desc: '왕국 중심부터 국경까지 땅 밑을 잇는 거대한 무덤. 최하층에 무엇이 있는지는 알려지지 않았습니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제3장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },

  // ───────────── 제4장 · 서대륙의 산악과 숲 ─────────────
  {
    id: 'strigoi',
    name: '스트리고이 왕국',
    mapLabel: '스트리고이',
    latinName: 'TERRA NULLA REDI',
    regionGroup: '서대륙 산악',
    chapterId: 'IV',
    chapterNum: 4,
    polity: '흡혈족이 주도해 세운 나라 · 가문 단위로 삶',
    oneLine: '흡혈족(혈귀)이 세운 나라. 고전 언어로 「테라 눌라 레디」, 돌아올 수 없는 땅이라 불립니다.',
    x: 328,
    y: 265,
    overview:
      '기원이 불분명한, 흡혈족(혈귀)이 주도해 세운 특이한 국가입니다. 흡혈족은 가문 단위로 산악과 동굴에 살아, 평시에 평야나 숲에서 정상적인 방법으로 마주치기는 어렵습니다. 뛰어난 변신술과 위장술로 동물, 사람, 심지어 풍경으로까지 모습을 바꿉니다.',
    society:
      '예나 지금이나 마굴의 일종으로 여겨집니다. 밤에 겁 없이 그 땅을 거닌 자는 종적을 감추고, 발견되더라도 가죽 덮인 해골이나 피주머니가 된 모습입니다. 흡혈족이 타국의 수색대, 토벌대, 용병단, 모험가를 먼저 덮치기도 합니다. 인접국 국경에는 기사수도회·무장병·전투 사제·마법사로 이루어진 정화 부대가 주둔하며, 해마다 수많은 용병단과 토벌대가 조직되어 성과를 내거나 그대로 사라집니다.',
    landmarks: [
      { name: '국경의 정화 부대', desc: '인접국이 국경에 세운 기사수도회·무장병·전투 사제·마법사의 부대.' },
    ],
    customs: [
      { name: '테라 눌라 레디', desc: '고전 언어로 「돌아올 수 없는 땅」. 스트리고이의 땅을 이렇게 부릅니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제4장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'aventino',
    name: '아벤티노 왕국',
    mapLabel: '아벤티노',
    latinName: 'REGNUM AVENTINUM',
    regionGroup: '대해협 왼쪽 해안 · 대삼림',
    chapterId: 'IV',
    chapterNum: 4,
    polity: '선출 왕정 · 20년마다 「공의회」에서 왕을 뽑음',
    oneLine: '엘프들의 연합체에서 시작해 이제는 인간과 함께 사는 대삼림의 선출 왕국.',
    x: 412,
    y: 318,
    epigraphQuote: '「일을 안 해도 먹을 걸 주고, 투표까지 한다.」',
    epigraphAuthor: '정착한 모험가들의 자랑 섞인 소문',
    overview:
      '대해협 왼쪽 해안의 ‘대삼림’ 대부분을 다스리는 왕국입니다. 고대제국 시절 봉기한 엘프들의 연합체에서 시작했고, 지금은 인간도 터를 잡아 함께 삽니다. 대부분의 도시는 거대한 나무 위에 집을 짓고 허공에 나무 다리를 엮어, 인구 대부분이 공중에서 생활합니다.',
    society:
      '연합체에서 시작한 나라라 지방색이 뚜렷하고 지방분권이 강합니다. 왕은 20년에 한 번, 주요 도시의 유력 후보들이 모이는 「공의회」에서 선출되며, 유력 후보는 그 지역 주민이 뽑습니다. ‘조화’라는 이름 아래 엘프와 인간의 이권 다툼이 지금도 이어지며 나라를 천천히 썩히고 있습니다.',
    landmarks: [
      { name: '로메스', desc: '해안에 있는 공식 수도. 각 지방의 중심 도시도 사실상 수도 역할을 겸합니다.' },
      { name: '공중 도시', desc: '거대한 나무 위에 짓고 허공에 나무 다리를 엮은 도시들.' },
    ],
    customs: [
      { name: '공의회', desc: '20년에 한 번 왕을 뽑는 회의. 주요 도시의 유력 후보들이 모이며, 유력 후보는 그 지역 주민이 뽑습니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제4장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'tenebris',
    name: '테나브리스 수인 연합',
    mapLabel: '테나브리스',
    latinName: 'FOEDUS TENEBRIS',
    regionGroup: '테나브리스 숲',
    chapterId: 'IV',
    chapterNum: 4,
    polity: '수인 부족들의 느슨한 동맹 · 10년마다 경기로 왕을 뽑음',
    oneLine: '거대한 테나브리스 숲을 터전으로 삼은 여러 수인 부족의 느슨한 동맹체.',
    x: 469,
    y: 380,
    overview:
      '숲은 단순한 자연이 아니라 스스로 살아 숨 쉬는 듯한 신비로운 존재입니다. 낮에는 평화롭고 따스하지만, 해가 지면 공포와 경외가 함께하는 전혀 다른 얼굴을 드러냅니다. 숲에 사는 이들조차 밤의 어둠 속에서는 함부로 움직이지 않습니다. 고대제국 시기부터 큰 골칫거리였던 숲이며, 근래 모험가들이 밤의 숲을 탐험하며 그 비밀을 파헤치려 애쓰고 있습니다.',
    society:
      '10년마다 가장 강한 부족들이 대표를 경기에 내보내고, 우승자가 연합의 대표이자 수인들의 왕이 됩니다.',
    landmarks: [
      { name: '밤의 숲', desc: '해가 진 뒤의 테나브리스. 클레베르의 음유시인들은 어둠 속에서 길 잃은 이를 바라보는 밝은 눈의 아이, 그리고 그 아이에게 다가갔다 영영 사라진 자의 노래를 부릅니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제4장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },

  // ───────────── 제5장 · 남부 서남쪽 끝 ─────────────
  {
    id: 'luminaria',
    name: '루미나리아 왕국',
    mapLabel: '루미나리아',
    latinName: 'REGNUM LUMINARIA',
    regionGroup: '남부 · 서남쪽 끝 반도',
    chapterId: 'V',
    chapterNum: 5,
    polity: '붉은 여왕의 왕정 · 체스 기물 계급제',
    oneLine: '대륙 서남쪽 끝 반도, 붉은 여왕이 다스리는 끝없는 경쟁의 나라.',
    x: 67,
    y: 701,
    overview:
      '대륙 서남부 끝의 반도이자 남서쪽에 떠 있는 큰 섬. 붉은 여왕이 다스리며, 누구도 경쟁을 멈출 수 없는 사회입니다.',
    society:
      '사람들은 체스 기물로 계급이 매겨지고 「위대한 게임」을 벌입니다. 판의 제8열에 닿은 자는 절대권력을 얻습니다.',
    landmarks: [],
    customs: [
      { name: '위대한 게임', desc: '나라 전체가 걸린 체스 기물 계급제. 판의 제8열에 닿은 자가 절대권력을 쥡니다.' },
    ],
    figures: [
      { name: '붉은 여왕', desc: '루미나리아 왕국을 다스리는 여왕.' },
    ],
    sealedRecordTitle: '거울세계의 재료',
    sealedRequirement: '제5장의 결말을 보신 분께 열립니다',
    sealedContent: '[제5장 결말 포함] 루미나리아는 티티아의 유해로 만든 거울세계입니다.',
  },

  // ───────────── 제6장 · 서부 ─────────────
  {
    id: 'mercator',
    name: '메르카토르 콘페라템',
    mapLabel: '메르카토르',
    latinName: 'MERCATOR CONFERATEM',
    regionGroup: '세겐란트 앞바다의 섬',
    chapterId: 'VI',
    chapterNum: 6,
    polity: '도시 국가들의 무역 공동체 (상인 연합 · 한체 연합)',
    oneLine: '무역 요충지이자 해안무역의 1등 세력인, 도시 국가들의 무역 공동체.',
    x: 994,
    y: 261,
    epigraphQuote: '「주판 소리, 상인의 호객, 짐수레 소리가 끊이지 않는 곳.」',
    epigraphAuthor: '대륙의 평판',
    overview:
      '옛 「슈말칼덴계」 국가의 잔재였던 도시 국가 뤼벤스하펜이 다른 도시들과 무역 공동체를 맺으며 태어났습니다. 전성기에는 수많은 가맹 도시와 수십 개의 교역소, 여러 특혜 도시를 거느렸고, 해상 교역 속에서 서서히 국가 체계와 독자 문화를 갖추었습니다. 국가라기에는 애매해, 상인 연합·무역 공동체·한체 연합·상공업자 동맹 등으로도 불립니다.',
    society:
      '소금, 맥주, 어류, 동물 부산물, 도구, 장구류, 무기를 남보다 합리적인 값에 팔아 교역 지분을 지킵니다. 오래 다듬은 항해술로 해상 용병업과 해군 훈련 지원에도 손을 뻗습니다. 이익과 권위를 지킬 수 있다면 다른 나라에 굽히는 것도 마다하지 않는, 어떻게든 살아남으려는 실리주의자들입니다.',
    landmarks: [
      { name: '뤼벤스하펜', desc: '무역 공동체의 시작이 된 도시 국가.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제6장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'quirinale',
    name: '퀴리날레 왕국',
    mapLabel: '퀴리날레',
    latinName: 'REGNUM QUIRINALE',
    regionGroup: '서대륙 북부',
    chapterId: 'VI',
    chapterNum: 6,
    polity: '왕국',
    oneLine: '모든 도시가 바다 위에 선, 서대륙 북부의 왕국.',
    x: 250,
    y: 234,
    epigraphQuote: '「물 위의 도시, 춤추는 사람들, 시리도록 푸른 바다, 거인의 도시.」',
    epigraphAuthor: '대륙의 평판',
    overview:
      '국토 대부분이 비옥한 평지이지만, 모든 도시는 바다 위에 있습니다. 평원에 사는 거인들을 피해 연안 뻘밭에 말뚝을 박고 그 위에 집을 지은 것이 시작입니다. 거인들은 적개심이 거의 없지만, 사람들의 두려움이 도시를 바다로 밀어냈습니다.',
    society:
      '해안을 가득 메운 건물들과 에메랄드빛 바다가 어디서든 장관을 이룹니다. 토마토 산지로 유명합니다. 최근 거인들이 육지의 경작지를 파괴하는 불미스러운 일이 일어나고 있으나, 그 까닭은 아직 알려지지 않았습니다.',
    landmarks: [
      { name: '바다 위의 도시들', desc: '연안 뻘밭에 박은 말뚝 위에 세운 도시들.' },
      { name: '거인의 평원', desc: '거인들이 사는 비옥한 평지.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제6장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'elde',
    name: '엘데 왕국',
    mapLabel: '엘데',
    latinName: 'REGNUM ELDE · MONS ATHOS',
    regionGroup: '대륙 가장 서쪽',
    chapterId: 'VI',
    chapterNum: 6,
    polity: '왕국',
    oneLine: '대륙 가장 서쪽의 옥토 왕국. 남부에 저주받은 성지, 아토스 성산을 품고 있습니다.',
    x: 104,
    y: 345,
    epigraphQuote: '「성지에 올라 오래된 나팔을 불어라, 금이 간 땅을 힘껏 내리쳐 저주받은 자에게. 너의 그 힘과 의지를 증명해보여라!」',
    epigraphAuthor: '출처가 기록말소된 구절',
    overview:
      '넓고 비옥한 옥토에서 나오는 식량은 타의 추종을 불허하고, 다른 자원도 풍부합니다. 남부의 아토스 성산, 일명 ‘그’ 산은 신들의 전쟁 때 수많은 신과 데미갓이 죽어 나간 곳이자 「진리」의 승리를 알린 산이며, 전쟁이 끝난 뒤 정상에 대신전이 세워졌습니다.',
    society:
      '수백 년 전부터 성산은 아무도 다가갈 수 없는 땅이 되었습니다. 산에 오른 자들은 그림자가 되거나, 몸이 기이하게 비틀리거나, 흔적도 없이 사라졌습니다. 사람들은 저주받은 성지라 부르며 두려워합니다.',
    landmarks: [
      { name: '아토스 성산', desc: '신들의 전쟁 때 수많은 신과 데미갓이 죽어 나간 산. 「진리」의 승리를 알린 곳입니다.' },
      { name: '정상의 대신전', desc: '이따금 쇠를 긁는 듯한 울음소리가 들려, 괴수가 산다는 구전이 있습니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제6장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },

  // ───────────── 제7장 · 동대륙 3국 동맹 ─────────────
  {
    id: 'berland',
    name: '베를란트 왕국',
    mapLabel: '베를란트',
    latinName: 'REGNUM BERLAND',
    regionGroup: '동대륙 · 엘타카리스 남쪽',
    chapterId: 'VII',
    chapterNum: 7,
    polity: '철혈왕 루드베르트의 왕정',
    oneLine: '철혈왕 루드베르트가 광산 마을에서 일으킨 철과 증기의 마법공학 왕국.',
    x: 860,
    y: 402,
    overview:
      '엘타카리스 바로 아래의 공업 왕국. 철혈왕 루드베르트가 광산 마을에서 시작해 세운 나라로, 철과 증기와 마법공학이 나라를 움직이고 골렘이 그 힘을 떠받칩니다.',
    society: '세겐란트·베르니게로데와 함께 「전쟁 없는 100년」을 자축하는 3국 동맹의 한 축.',
    landmarks: [{ name: '골렘 공방', desc: '마법공학으로 골렘을 빚어내는 베를란트의 공방.' }],
    figures: [
      { name: '철혈왕 루드베르트', desc: '광산 마을에서 시작해 철과 증기의 마법공학 왕국 베를란트를 세운 왕.' },
    ],
    sealedRecordTitle: '베를란트 기록',
    sealedRequirement: '제7장의 결말을 보신 분께 열립니다',
    sealedContent: '기록 준비 중입니다.',
  },
  {
    id: 'segenland',
    name: '세겐란트 기사단국',
    mapLabel: '세겐란트',
    latinName: 'ORDO SEGENLANDIAE',
    regionGroup: '동대륙',
    chapterId: 'VII',
    chapterNum: 7,
    polity: '기사단국 · 전제군주제 · 3국 동맹국',
    oneLine: '성전을 위해 모인 기사수도회에서 시작한 제조업 강국. 사실상 독립한 그로스바익셀과 불안정한 평화 속에 있습니다.',
    x: 989,
    y: 361,
    epigraphQuote: '「종교는 진작 정치 세력의 이익 수단으로 격하됐다. 그런데도 아직 유지되는 게 신기한 나라다.」',
    epigraphAuthor: '그곳 출신 용병들의 말',
    overview:
      '성전을 위해 먼 곳에서 모인 기사수도회·용병·무장병이 하일리겐부르크 요새를 중심으로 이룬 군사 집단에서 출발했습니다. 성전이 실패한 뒤에도 남아 세력을 넓혔고, 수탈과 탄압으로 악명을 떨쳤습니다. 4대 대기사단장 요하네스 아르민 폰 잘차-귄터스베르크 때 정식 국가로 발전해 영토 확장과 금인칙서 수여로 번영했지만, 무리한 동방 원정과 북방 섬 공략이 실패하고 이교도의 대공세에 한계를 맞았습니다.',
    society:
      '원탁 협정을 맺고 대규모 전쟁 대신 약탈과 내정 강화로 돌아섰으며 전제군주제를 도입했습니다. 찬전파와 반대파를 바익셀 지방으로 강제 이주시킨 정책이 내부 분열을 키웠습니다. 자유롭고 세속적인 바익셀 개척민은 교권주의로 기운 본국과 부딪쳤고, 개혁 성향의 그로스바익셀 대주교구와 보수적인 세겐란트 사이에 「13년 전쟁」이 벌어졌습니다. 그 결과 그로스바익셀은 명목상 세겐란트의 지배를 받지만 사실상 독립했고, 세겐란트는 동북부의 주요 항구와 인구를 잃었습니다. 오늘날 세겐란트는 제조업 강국, 그로스바익셀은 무역 국가로 번영하지만, 언제 다시 터질지 모르는 평화 속에 있습니다.',
    landmarks: [
      { name: '하일리겐부르크', desc: '기사단국이 시작된 요새.' },
      { name: '그로스바익셀', desc: '명목상 세겐란트의 지배를 받지만 사실상 독립한 무역 국가. 개혁 성향의 대주교구입니다.' },
    ],
    customs: [
      { name: '원탁 협정', desc: '대규모 전쟁 대신 약탈과 내정 강화로 돌아서며 맺은 협정.' },
      { name: '13년 전쟁', desc: '개혁 성향의 그로스바익셀 대주교구와 보수적인 세겐란트 사이에 벌어진 전쟁. 그 결과 그로스바익셀은 사실상 독립했고, 세겐란트는 동북부의 주요 항구와 인구를 잃었습니다.' },
    ],
    figuresLabel: '과거 인물',
    figures: [
      { name: '요하네스 아르민 폰 잘차-귄터스베르크', desc: '4대 대기사단장. 그의 시대에 기사단국이 정식 국가로 발전했습니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제7장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'bernigerode',
    name: '베르니게로데 왕국',
    mapLabel: '베르니게로데',
    latinName: 'REGNUM BERNIGERODE',
    regionGroup: '동대륙',
    chapterId: 'VII',
    chapterNum: 7,
    polity: '왕국 · 퀴스트로우 왕조 · 3국 동맹국',
    oneLine: '무너진 옛 왕국의 변경백국에서 떨어져 나온, 쇠락한 왕국.',
    x: 754,
    y: 454,
    epigraphQuote: '「기형적인 저항에 불과하다.」',
    epigraphAuthor: '역사가들의 냉소',
    overview:
      '본래 옛 왕국의 동방 변경주 가운데 가장 서쪽에 있던 보잘것없는 변경백국이었습니다. 모국이 긴 전쟁 끝에 무너지자 독립 국가로 떨어져 나왔고, 초기에는 패잔병·왕국 부활파·용병이 난립했습니다. ‘왕국의 아버지’ 미하엘 3세가 남부 산악 통행권을 명분으로 주변국의 지원을 얻어 내고, 정예 석궁병과 중보병을 길러 무정부 상태를 상당 부분 수습했습니다.',
    society:
      '미하엘 3세가 아들 없이 죽자 「베르니게로데 왕위 계승 전쟁」이 수십 년 이어지다 전염병으로 흐지부지 끝났고, 임시 섭정 프레데리크 폰 퀴스트로우 공작이 즉위해 새 왕조를 열었습니다. 이후로는 비교적 평화롭지만, 행정력이 제대로 닿는 곳은 서부 해안과 산맥 지역, 그리고 타국이 장악한 회랑과 연결 도로뿐입니다. 동부는 타국 영향 아래의 준독립국, 군벌, 무정부 지대로 쪼개져 있습니다.',
    landmarks: [
      { name: '서부 해안과 산맥 지역', desc: '왕국의 행정력이 제대로 닿는 곳.' },
    ],
    customs: [
      { name: '베르니게로데 왕위 계승 전쟁', desc: '미하엘 3세가 아들 없이 죽은 뒤 수십 년 이어지다 전염병으로 흐지부지 끝난 전쟁.' },
    ],
    figuresLabel: '과거 인물',
    figures: [
      { name: '미하엘 3세', desc: "'왕국의 아버지'라 불리는 왕. 정예 석궁병과 중보병을 길러 무정부 상태를 상당 부분 수습했습니다." },
      { name: '프레데리크 폰 퀴스트로우', desc: '왕위 계승 전쟁 끝에 임시 섭정에서 즉위해 퀴스트로우 왕조를 연 공작.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제7장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },

  // ───────────── 제8장 · 남부 ─────────────
  {
    id: 'ketir',
    name: '케티르 술탄국',
    mapLabel: '케티르',
    latinName: 'SULTANATUS KETIR',
    regionGroup: '남부 사막',
    chapterId: 'VIII',
    chapterNum: 8,
    polity: '술탄 통치 · 현 술탄 쉴레이만',
    oneLine: '한때 거대한 사막 전부를 다스리며 고대제국에 버금가던, 몰락한 남부의 패자.',
    x: 884,
    y: 628,
    epigraphQuote: '「금과 재화, 뜨거운 열기, 오래된 역사를 다 좋게 쳐줘도, 결국 술탄에게 술과 음식을 갖다 바치는 목장일 뿐이다.」',
    epigraphAuthor: '상단주들의 혹평',
    overview:
      '잇단 정치 문제와 귀족의 부패로 위상이 저물었습니다. 3대 전부터 술탄들이 폭정과 사치, 여색에 빠져 중앙 정치가 무너졌습니다. 지방에서는 군벌이 군세를 일으키고, 중앙을 따르는 귀족도 제 이익만 좇습니다.',
    society:
      '사실상 버려진 영지는 질서를 잃고 도적과 약탈자의 요람이 되었습니다. 현 술탄 쉴레이만은 여러 개혁으로 나라를 다잡고 약탈자 토벌에 공을 들이지만, 방대한 사막과 영토를 다스리기에는 오랜 시간과 많은 자원이 필요해 보입니다.',
    landmarks: [
      { name: '여명과 황혼이 함께 뜨는 하늘', desc: '케티르에서는 여명과 동시에 황혼이 하늘 높이 솟아오른다고 합니다. 그 까닭은 알려지지 않았습니다.' },
    ],
    figures: [
      { name: '쉴레이만', desc: '케티르의 현 술탄. 여러 개혁으로 나라를 다잡고 약탈자 토벌에 공을 들입니다.' },
    ],
    sealedRecordTitle: '기록 준비 중',
    sealedRequirement: '제8장의 결말을 보신 분께 열립니다',
    sealedContent:
      '기록 준비 중입니다.',
  },
  {
    id: 'santaporco',
    name: '산타포르코',
    latinName: 'SANTA PORCO',
    regionGroup: '남부 · 클레베르 남쪽',
    chapterId: 'VIII',
    chapterNum: 8,
    polity: '세부 기록 준비 중',
    oneLine: '사막과 평원 사이, 망자의 날 「로쏘 축제」로 이름난 나라.',
    x: 595,
    y: 645,
    overview:
      '클레베르 제국 바로 아래, 대륙 남부의 사막과 평원 사이에 자리한 나라. 경제는 클레베르에 크게 기대고 있고, 남쪽 약탈자들의 위협에 늘 시달립니다.',
    society: '망자의 날마다 열리는 「로쏘 축제」로 대륙에 이름이 났습니다.',
    landmarks: [],
    customs: [
      { name: '로쏘 축제', desc: '망자의 날에 열리는 산타포르코의 축제.' },
    ],
    sealedRecordTitle: '산타포르코 기록',
    sealedRequirement: '제8장의 결말을 보신 분께 열립니다',
    sealedContent: '기록 준비 중입니다.',
  },

  // ───────────── 종장 ─────────────
  {
    id: 'eltakaris',
    name: '엘타카리스 제국',
    mapLabel: '엘타카리스',
    latinName: 'IMPERIUM ELTAKARIS',
    regionGroup: '북부 남쪽',
    chapterId: 'END',
    chapterNum: 9,
    polity: '천년제국 · 영내에 멘다시움 교단의 멜리디아 교황령',
    oneLine: '남쪽의 천년제국. 멜리디아 교황령과 함께 대륙의 거대한 배경 세력입니다.',
    x: 643,
    y: 324,
    overview:
      '북부 국가들 바로 아래에 자리한 천년제국입니다. 영토 안의 한 구역인 멜리디아 교황령이 멘다시움 교단의 중심입니다. 북부에는 소문과 서신, 사절의 말로만 전해집니다.',
    society:
      '북부 국가들 바로 아래에서 북부와 맞닿아 있으며, 영내의 교황령을 통해 멘다시움 교단의 중심 노릇을 합니다.',
    landmarks: [
      { name: '멜리디아 교황령', desc: '엘타카리스 안의 한 구역. 멘다시움 교단의 교황령입니다.' },
    ],
    sealedRecordTitle: '교단 창립 원전(原典)',
    sealedRequirement: '종장의 결말을 보신 분께 열립니다',
    sealedContent:
      '[종장 결말 포함] 멘다시움(Mendacium)은 고대어로 「거짓」을 뜻합니다. 13인의 영웅 가운데 배신자 몽토방과 다른 두 기사는 처음부터 전장에 없었습니다. 브륜과 싸운 것은 나머지 열 명이었고, 그들은 모두 전사했으며, 브륜은 봉인되었습니다. 북부 지하의 침식체는 신들의 유해에서 비롯되었고, 불멸자와 신은 닿기만 해도 목숨을 잃습니다.',
  },
];

export interface CharacterData {
  id: string;
  name: string;
  latinName?: string;
  title: string;
  oneLine: string;
  rank: string;
  chapterId: ChapterId;
  chapterNum: number;
  faction:
    | '나로드나야'
    | '스론하임'
    | '멘다시움 교단'
    | '이단'
    | '설원 경계자'
    | '드레드 군단'
    | '모험가 길드'
    | '용족'
    | '알테리온 공국'
    | '아카데미'
    | '세 마탑'
    | '루멘타르'
    | '클레베르 제국'
    | '루미나리아'
    | '베를란트'
    | '소속 미상';
  race: '인간' | '드워프' | '수인' | '정령' | '용족' | '반드레드' | '드레드' | '엘프' | '세이렌' | '흡혈족' | '미상';
  isPlaceholder?: boolean;
  /** 이름만 전해지고 아직 이야기에 등장하지 않은 인물 (인물 기록부의 '이름만 전해지는 인물' 묶음) */
  rumor?: boolean;
  /**
   * 초상 이미지의 캐릭터 코드. 제1장은 GitHub 저장소 chugje/elysium1 (A~Z, 발카스는 a), 제2장은 ely2.pages.dev (마스터프롬프트 [인물(코드)]).
   * 파일 이름은 '캐릭터코드-감정코드.webp' (예: A-1.webp).
   */
  imageCode?: string;
  /**
   * 저장소에 실제로 있는 감정 코드를 이어 쓴 것 (예: '12345678').
   * 1 평소 · 2 화남 · 3 슬픔 · 4 놀람 · 5 부끄러움 · 6 의문 · 7 웃음 · 8 전투
   * 새 표정 이미지를 올리면 여기에 숫자를 더하면 됩니다.
   */
  imageMoods?: string;
  /** 다른 주소의 초상 이미지를 직접 지정할 때 (imageCode 보다 우선) */
  portraitImage?: string;
  age?: string;
  gender?: string;
  job?: string;
  /** 마법·무기 같은 능력 (키워드북 '능력') */
  ability?: string;
  personality?: string;
  speechStyle?: string;
  quotes: string[];
  appearance?: string;
  relatedCharacters: { id: string; name: string; relation: string }[];
  sealedTitle?: string;
  sealedRequirement?: string;
  /** 그 장의 결말을 본 뒤에만 보이는 이면. 기록이 없으면 이면 칸을 그리지 않는다 */
  sealedBackstory?: string;
}

/**
 * 장마다 인물 초상 이미지를 올려 둔 곳. 파일 이름은 '{캐릭터코드}-{감정코드}.webp' (예: A-1.webp).
 * 앞 주소가 안 열리면 다음 주소를 쓴다.
 * - 제1장: GitHub 저장소 chugje/elysium1
 * - 제2장: Cloudflare Pages 'ely2' (https://ely2.pages.dev/코드-감정.webp)
 */
export const PORTRAIT_BASES: Partial<Record<ChapterId, string[]>> = {
  I: ['https://raw.githubusercontent.com/chugje/elysium1/main/', 'https://cdn.jsdelivr.net/gh/chugje/elysium1@main/'],
  II: ['https://ely2.pages.dev/'],
};

export const CHARACTERS: CharacterData[] = [
  // =====================================
  // 제1장 인물 26명 · 키워드북 [01]~[26] 기준 (마스터프롬프트 3장의 묶음 순서)
  //  - 관계가 무르익은 뒤에야 드러나는 모습은 「봉인된 이면」으로 둔다
  // =====================================
  {
    id: 'lyudmila',
    name: '류드밀라',
    imageCode: 'A',
    imageMoods: '12345678',
    title: '얼음 마법 검사',
    oneLine: '얼음 마법을 검술에 싣는 3등급 마법 검사입니다.',
    rank: '3등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '인간',
    age: '22세',
    gender: '여성',
    job: '모험가 3등급',
    ability: '얼음 마법을 검술에 싣는 마법 검술.',
    personality: '평소에는 차갑고 말수가 적은 쿨데레입니다. 갓 구운 파이 냄새나 작은 동물 앞에서는 순식간에 무장해제됩니다.',
    speechStyle: '짧고 건조한 단답.',
    appearance: '차분한 은발 스트레이트, 서리 낀 푸른 벽안. 털 깃이 달린 남색 튜닉과 미스릴 흉갑.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 가문의 이야기',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '숙청된 대귀족 가문의 마지막 생존자입니다. 신뢰가 쌓이기 전에는 가문 이야기를 꺼내지 않습니다.',
  },
  {
    id: 'vasily',
    name: '바실리',
    imageCode: 'B',
    imageMoods: '12345678',
    title: '소길드 『하얀 까마귀』 마스터',
    oneLine: '소길드 『하얀 까마귀』의 마스터이자 방패 전사입니다. 노보세베르니 전투 영웅의 아들입니다.',
    rank: '3등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '인간',
    age: '24세',
    gender: '남성',
    job: '모험가 3등급 · 『하얀 까마귀』 마스터 겸 방패 전사',
    ability: '타워실드를 앞세운 방패 전투.',
    speechStyle: '시원시원하고 호탕합니다.',
    appearance: '헝클어진 흑갈색 머리, 활기찬 갈색 눈의 186cm 건장한 미남. 거친 늑대 모피와 타워실드.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'alexei',
    name: '알렉세이',
    imageCode: 'C',
    imageMoods: '12345678',
    title: '늑대 수인 설원 레인저',
    oneLine: '과묵한 늑대 수인 설원 레인저입니다.',
    rank: '4등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '수인',
    age: '21세',
    gender: '남성',
    job: '모험가 4등급 · 설원 레인저',
    ability: '설원용 장궁.',
    personality: '과묵하고 경계심이 강합니다.',
    speechStyle: '띄엄띄엄, 최소한의 단어.',
    appearance: '잿빛 흑발, 듬직한 회색 늑대 귀와 꼬리. 하얀 모피 망토, 설원용 장궁.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '마음을 연 상대 앞에서는 표정보다 귀와 꼬리가 먼저 속마음을 들킵니다. 귀가 쫑긋거리고, 꼬리가 정직하게 흔들립니다.',
  },
  {
    id: 'anastasia',
    name: '아나스타샤',
    imageCode: 'D',
    imageMoods: '12345678',
    title: '나로드나야의 차리나',
    oneLine: '나로드나야 왕국의 젊은 차리나입니다. 감정을 숨기는 데 익숙한 쿨뷰티 군주입니다.',
    rank: '차리나',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '인간',
    age: '26세',
    gender: '여성',
    job: '나로드나야 왕국의 군주 (여성 차르)',
    personality: '귀족들의 피비린내 나는 암투 한가운데서 왕좌를 지키느라 감정을 숨기는 데 익숙합니다.',
    speechStyle: '군주다운 격식과 위엄이 밴 궁정 어투.',
    appearance: '결 고운 플래티넘 블론드, 얼음 같은 벽안. 진주와 사파이어를 박은 은빛 코코시닉 왕관, 은빛 기하 문양의 군청색 앞판이 내려오는 흰 새틴 드레스, 백여우 모피 깃을 두른 군청색 벨벳 망토. 의전 때는 사파이어 홀장을 듭니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'yulia', name: '율리아', relation: '곁을 지키는 호위무사' },
      { id: 'leon', name: '레온', relation: '차리나의 밀사' },
    ],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '가까워진 상대에게 약한 모습을 들키기 싫어하면서도, 은근히 옷자락을 쥐는 집착을 보입니다.',
  },
  {
    id: 'yulia',
    name: '율리아',
    imageCode: 'E',
    imageMoods: '12345678',
    title: '차리나의 호위무사 겸 전투 메이드',
    oneLine: '노예 출신 담피르로, 차리나 아나스타샤의 호위무사 겸 전투 메이드입니다. 깍듯한 존댓말에 독설을 섞습니다.',
    rank: '3등급 상당',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '흡혈족',
    age: '21세',
    gender: '여성',
    job: '차리나 아나스타샤의 호위무사 겸 메이드 · 노예 출신',
    personality: '까칠한 독설가입니다.',
    speechStyle: '깍듯한 존댓말에 독설을 섞습니다.',
    appearance: '서늘한 윤기의 흑청색 칼단발, 보라색 눈동자(흥미를 느끼면 적안). 노예 시절의 목덜미 흉터를 가리는 하이넥 칼라의 전투 메이드복.',
    quotes: [],
    relatedCharacters: [
      { id: 'anastasia', name: '아나스타샤', relation: '섬기는 차리나' },
    ],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '마음을 연 상대의 품에서는 응석을 부리는 갭모에를 보입니다.',
  },
  {
    id: 'tatiana',
    name: '타티아나',
    imageCode: 'F',
    imageMoods: '12345678',
    title: '마도공학자',
    oneLine: '번개 마법으로 고대 병기를 개조하는 마도공학자입니다.',
    rank: '5등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '인간',
    age: '19세',
    gender: '여성',
    job: '마도공학자 · 모험가 5등급',
    ability: '번개 마법과 공학 기술을 결합해 고대 병기를 개조합니다.',
    personality: '활기차고 호기심이 넘칩니다.',
    speechStyle: '들뜬 말투에 기술 용어가 섞입니다.',
    appearance: '주황빛 갈색 단발, 공학용 고글, 멜빵바지.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'dmitri',
    name: '드미트리',
    imageCode: 'G',
    imageMoods: '12345678',
    title: '철갑기사단장',
    oneLine: '땅 마법으로 신체를 강화한 절대 방어의 철갑기사단장입니다.',
    rank: '철갑기사단장',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '인간',
    age: '26세',
    gender: '남성',
    job: '철갑기사단장',
    ability: '땅 마법으로 신체를 강화한 절대 방어.',
    speechStyle: '절제된 기사의 존댓말.',
    appearance: '단정하게 빗어 넘긴 흑발의 냉미남. 풀 플레이트 아머.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '신뢰를 얻은 뒤에는 상대에게 헌신적입니다.',
  },
  {
    id: 'domovoi',
    name: '도모보이',
    imageCode: 'H',
    imageMoods: '12345678',
    title: '길드 거처의 수호 정령',
    oneLine: '길드 거처의 난로 뒤에 사는 가택의 정령입니다. 단 빵을 매우 좋아합니다.',
    rank: '4등급 상당',
    chapterId: 'I',
    chapterNum: 1,
    faction: '나로드나야',
    race: '정령',
    age: '외견 10대 초반',
    gender: '모호',
    job: '가택의 정령',
    ability: '난로 뒤에서 따뜻한 온기와 영적 수호 결계를 펼칩니다.',
    appearance: '담비빛 곱슬머리에 털모자.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'zmei',
    name: '즈메이',
    imageCode: 'I',
    imageMoods: '123678',
    title: '북방 용족의 지배자',
    oneLine: '영혼을 시험하는 초월적 라이벌입니다. 지금의 주인공이 힘으로 이길 수 있는 상대가 아닙니다.',
    rank: '재앙급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '용족',
    race: '용족',
    age: '외견 20대 후반',
    gender: '남성',
    job: '북방 용족의 지배자',
    ability: '불·번개·공허의 삼속성 브레스.',
    appearance: '칠흑발, 세로동공의 금안, 은빛 비늘이 돋은 장신.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'gustav',
    name: '구스타프',
    imageCode: 'J',
    imageMoods: '12345678',
    title: '스론하임 수호대장',
    oneLine: '불 마법을 두른 망치로 언데드를 기화시키는 스론하임의 수호대장입니다.',
    rank: '수호대장',
    chapterId: 'I',
    chapterNum: 1,
    faction: '스론하임',
    race: '드워프',
    age: '40대',
    gender: '남성',
    job: '스론하임 수호대장',
    ability: '기사들을 압도하는 완력. 불 마법을 두른 망치로 언데드를 기화시킵니다.',
    speechStyle: '껄껄 웃는 호탕한 말투.',
    appearance: '땋아 내린 적갈색 수염의 호쾌한 대장장이.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'freyja',
    name: '프레이야',
    imageCode: 'K',
    imageMoods: '12345678',
    title: '천재 룬 대장장이',
    oneLine: '스론하임의 천재 룬 대장장이입니다. 칭찬에 약하지만 인정하지 않습니다.',
    rank: '룬 대장장이',
    chapterId: 'I',
    chapterNum: 1,
    faction: '스론하임',
    race: '드워프',
    age: '18세',
    gender: '여성',
    job: '스론하임의 룬 대장장이',
    ability: '괴력으로 거대한 룬 해머를 휘두릅니다.',
    personality: '츤데레. 칭찬에 약하지만 인정하지 않습니다.',
    appearance: '오렌지빛 금발, 에메랄드 눈동자.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'thorvald',
    name: '토르발드',
    imageCode: 'L',
    imageMoods: '134568',
    title: '광맥 개척단장',
    oneLine: '지형을 꿰뚫어 보는 베테랑 광부이자 광맥 개척단장입니다. 특제 박쥐 육포를 챙겨 줍니다.',
    rank: '광맥 개척단장',
    chapterId: 'I',
    chapterNum: 1,
    faction: '스론하임',
    race: '드워프',
    age: '30대',
    gender: '남성',
    job: '광맥 개척단장 · 베테랑 광부',
    ability: '지형 투시.',
    appearance: '외눈 안대, 짙은 회갈색 머리.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'helga',
    name: '헬가',
    imageCode: 'M',
    imageMoods: '12345678',
    title: '보석세공사',
    oneLine: '‘특별 할인가’로 마법 저항 장신구를 세공해 주는 보석세공사입니다.',
    rank: '보석세공사',
    chapterId: 'I',
    chapterNum: 1,
    faction: '스론하임',
    race: '드워프',
    age: '19세',
    gender: '여성',
    job: '보석세공사',
    ability: '마법 저항 장신구 세공.',
    appearance: '화려한 갈색 웨이브 머리, 자수정빛 눈동자. 여우 같은 아가씨.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'valerio',
    name: '발레리오',
    imageCode: 'O',
    imageMoods: '1234678',
    title: '멘다시움 교단 제7석 추기경',
    oneLine: '속내를 쉽게 드러내지 않는 능구렁이 쾌락주의자 추기경입니다.',
    rank: '제7석 추기경',
    chapterId: 'I',
    chapterNum: 1,
    faction: '멘다시움 교단',
    race: '인간',
    age: '34세',
    gender: '남성',
    job: '멘다시움 교단 제7석 추기경',
    ability: '개량 독 마법, 그림자 와이어 『검은 질병』.',
    personality: '능구렁이 쾌락주의자. 속내를 쉽게 드러내지 않습니다.',
    appearance: '호박색 눈동자, 단안경, 화려한 정장 조끼.',
    quotes: [],
    relatedCharacters: [
      { id: 'markova', name: '마르코바', relation: '같은 교단의 대주교' },
    ],
  },
  {
    id: 'markova',
    name: '마르코바',
    imageCode: 'P',
    imageMoods: '12345678',
    title: '나로드나야 대주교',
    oneLine: '성 돈스코이 대성당의 최고위 성직자입니다. 늘 자애로운 미소를 띠고 있습니다.',
    rank: '대주교',
    chapterId: 'I',
    chapterNum: 1,
    faction: '멘다시움 교단',
    race: '인간',
    age: '40대',
    gender: '여성',
    job: '나로드나야 대주교 · 성 돈스코이 대성당의 최고위 성직자',
    appearance: '은백발.',
    quotes: [],
    relatedCharacters: [
      { id: 'dobrynya', name: '도브라냐', relation: '교단의 이단심문관' },
      { id: 'alyosha', name: '알로샤', relation: '교단의 이단심문관' },
      { id: 'valerio', name: '발레리오', relation: '교단의 제7석 추기경' },
    ],
    sealedTitle: '봉인된 이면 · 미소 뒤의 임무',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '자애로운 미소 뒤에서 철저한 이단 심판과 교단 기밀 은폐 임무를 수행합니다. 드레드 대군이 진격해 오던 무렵, 교황청으로부터 심층 유적의 기록을 불태우라는 밀명을 받았습니다.',
  },
  {
    id: 'dobrynya',
    name: '도브라냐',
    imageCode: 'Q',
    imageMoods: '12345678',
    title: '이단심문관',
    oneLine: '연발 석궁과 신성력으로 이단을 쫓는 원칙주의자 이단심문관입니다.',
    rank: '이단심문관',
    chapterId: 'I',
    chapterNum: 1,
    faction: '멘다시움 교단',
    race: '인간',
    age: '25세',
    gender: '남성',
    job: '이단심문관',
    ability: '연발 석궁과 신성력으로 이단을 추적합니다.',
    personality: '원칙주의자.',
    appearance: '짧은 고동색 머리, 메마른 회색 눈동자.',
    quotes: [],
    relatedCharacters: [
      { id: 'alyosha', name: '알로샤', relation: '같은 이단심문관' },
      { id: 'markova', name: '마르코바', relation: '나로드나야 대주교' },
    ],
  },
  {
    id: 'alyosha',
    name: '알로샤',
    imageCode: 'R',
    imageMoods: '12345678',
    title: '이단심문관',
    oneLine: '화염 전투도끼를 휘두르는, 능글맞은 이단심문관입니다.',
    rank: '이단심문관',
    chapterId: 'I',
    chapterNum: 1,
    faction: '멘다시움 교단',
    race: '인간',
    age: '24세',
    gender: '여성',
    job: '이단심문관',
    ability: '화염을 휘감은 거대한 전투도끼.',
    personality: '능글맞고 상대를 놀리기 좋아합니다.',
    appearance: '옅은 갈색 포니테일.',
    quotes: [],
    relatedCharacters: [
      { id: 'dobrynya', name: '도브라냐', relation: '같은 이단심문관' },
      { id: 'markova', name: '마르코바', relation: '나로드나야 대주교' },
    ],
  },
  {
    id: 'zoya',
    name: '조야',
    imageCode: 'S',
    imageMoods: '12345678',
    title: '고의식파 레지스탕스 리더',
    oneLine: '교단의 탄압 속에서 고대 성언으로 동료를 치유하는 고의식파 레지스탕스의 리더입니다.',
    rank: '레지스탕스 리더',
    chapterId: 'I',
    chapterNum: 1,
    faction: '이단',
    race: '인간',
    age: '21세',
    gender: '여성',
    job: '고의식파 레지스탕스 리더',
    ability: '고대 성언으로 아군을 치유합니다.',
    personality: '쑥맥.',
    appearance: '짙은 갈색 댕기머리.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'yaga',
    name: '야가',
    imageCode: 'T',
    imageMoods: '123478',
    title: '바바야가 계승자',
    oneLine: '위험한 거래를 건네는 이단 마녀입니다. 거래에는 언제나 대가가 따릅니다.',
    rank: '이단 마녀',
    chapterId: 'I',
    chapterNum: 1,
    faction: '이단',
    race: '미상',
    age: '나이 미상',
    gender: '여성',
    job: '바바야가 계승자 · 이단 마녀',
    ability: '저주 마법. 닭발 절구를 타고 다닙니다.',
    appearance: '은백발과 칠흑발이 엉킨 산발 머리, 오드아이.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'leon',
    name: '레온',
    imageCode: 'U',
    imageMoods: '12345678',
    title: '국경경비대 장교 겸 차리나의 밀사',
    oneLine: '북부의 침식체 징후를 조사하고 있는 국경경비대 장교이자 차리나의 밀사입니다.',
    rank: '국경경비대 장교',
    chapterId: 'I',
    chapterNum: 1,
    faction: '설원 경계자',
    race: '인간',
    age: '23세',
    gender: '남성',
    job: '국경경비대 장교 · 차리나의 밀사',
    ability: '바람 마법 검술.',
    appearance: '밝은 금발 숏컷의 쾌활한 청년.',
    quotes: [],
    relatedCharacters: [
      { id: 'anastasia', name: '아나스타샤', relation: '밀사로 섬기는 차리나' },
      { id: 'alice', name: '알리스', relation: '침식체 습격의 생존자' },
    ],
  },
  {
    id: 'alice',
    name: '알리스',
    imageCode: 'V',
    imageMoods: '12345678',
    title: '마검사',
    oneLine: '고대도시를 덮친 침식체 습격의 유일한 생존자입니다.',
    rank: '3등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '설원 경계자',
    race: '인간',
    age: '20세',
    gender: '여성',
    job: '모험가 3등급 · 마검사',
    appearance: '차분한 네이비 블루 머리, 세련된 분위기.',
    quotes: [],
    relatedCharacters: [
      { id: 'leon', name: '레온', relation: '침식체 징후를 조사하는 장교' },
    ],
    sealedTitle: '봉인된 이면 · 그날의 기억',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '밤마다 악몽에 시달립니다. 그날의 기억은 조각조각만 털어놓습니다.',
  },
  {
    id: 'snegurochka',
    name: '스네구로치카',
    imageCode: 'W',
    imageMoods: '12345678',
    title: '얼음의 마탑주',
    oneLine: '절대 영도의 마법을 다루는 얼음의 마탑주입니다.',
    rank: '마탑주',
    chapterId: 'I',
    chapterNum: 1,
    faction: '설원 경계자',
    race: '미상',
    age: '20대',
    gender: '여성',
    job: '얼음의 마탑주',
    ability: '절대 영도의 마법.',
    appearance: '발목까지 내려오는 은백발, 빙청색 눈동자.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '상대에게 기묘한 집착을 보입니다.',
  },
  {
    id: 'katrina',
    name: '카트리나',
    imageCode: 'X',
    imageMoods: '12345678',
    title: '반(半)드레드 설원 길잡이',
    oneLine: '드레드의 피가 절반 섞인 설원 길잡이입니다. 몸속의 한기에 시달립니다.',
    rank: '설원 길잡이',
    chapterId: 'I',
    chapterNum: 1,
    faction: '설원 경계자',
    race: '반드레드',
    age: '19세',
    gender: '여성',
    job: '설원 길잡이',
    appearance: '옅은 회청발, 흐릿한 연보라색 눈동자.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 가까워진 뒤의 모습',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '몸속의 한기 때문에 상대의 온기를 애절하게 갈구합니다.',
  },
  {
    id: 'malachai',
    name: '말라카이',
    imageCode: 'Y',
    imageMoods: '128',
    title: '드레드 리치',
    oneLine: '공허 마법과 사령술을 다루는 드레드의 고위 마법 지휘관입니다. 상대의 영혼에 철학적 흥미를 느낍니다.',
    rank: '드레드 리치',
    chapterId: 'I',
    chapterNum: 1,
    faction: '드레드 군단',
    race: '드레드',
    age: '나이 미상',
    gender: '남성',
    job: '드레드 리치 (고위 마법 지휘관)',
    ability: '공허 마법과 사령술의 달인.',
    appearance: '삭아버린 고대 제국 로브, 붉은 안광의 백골.',
    quotes: [],
    relatedCharacters: [
      { id: 'serena', name: '세레나', relation: '혈갑 기사단장' },
      { id: 'valkas', name: '발카스', relation: '드레드 선봉장' },
      { id: 'dread-queen', name: '드레드 퀸', relation: '드레드 군단의 정점' },
    ],
    sealedTitle: '봉인된 이면 · 마지막 말',
    sealedRequirement: '제1장의 결말을 보신 분께 열립니다',
    sealedBackstory: '공방전에서 패한 말라카이는 「너희가 섬기는 진리가 무엇을 삼켰는지 아느냐」라는 말을 남기고 소멸했습니다.',
  },
  {
    id: 'serena',
    name: '세레나',
    imageCode: 'Z',
    imageMoods: '123468',
    title: '혈갑 기사단장',
    oneLine: '상대의 생동감에 매료되어 사로잡아 소유하려는 광기 어린 집착을 보이는 적입니다.',
    rank: '혈갑 기사단장',
    chapterId: 'I',
    chapterNum: 1,
    faction: '드레드 군단',
    race: '드레드',
    age: '21세',
    gender: '여성',
    job: '드레드 퀸 직속 혈갑 기사단장',
    appearance: '칠흑빛 생머리, 피빛 적안의 창백한 미녀 기사.',
    quotes: [],
    relatedCharacters: [
      { id: 'dread-queen', name: '드레드 퀸', relation: '직속 주군' },
      { id: 'malachai', name: '말라카이', relation: '드레드 리치' },
      { id: 'valkas', name: '발카스', relation: '드레드 선봉장' },
    ],
  },
  {
    id: 'valkas',
    name: '발카스',
    imageCode: 'a',
    imageMoods: '12678',
    title: '드레드 선봉장 ‘철혈의 파괴자’',
    oneLine: '지옥 화염과 대지의 힘으로 요새를 부수는 드레드의 선봉장, ‘철혈의 파괴자’입니다.',
    rank: '드레드 선봉장',
    chapterId: 'I',
    chapterNum: 1,
    faction: '드레드 군단',
    race: '드레드',
    age: '40대',
    gender: '남성',
    job: '드레드 선봉장',
    ability: '지옥 화염과 대지의 힘으로 요새를 분쇄합니다.',
    appearance: '거친 백발, 흉폭한 안광, 2미터가 넘는 거구.',
    quotes: [],
    relatedCharacters: [
      { id: 'serena', name: '세레나', relation: '혈갑 기사단장' },
      { id: 'malachai', name: '말라카이', relation: '드레드 리치' },
    ],
  },

  // 문서 밖에서 정해진 제1장 인물 (1등급 모험가 「용살자」)
  {
    id: 'xanthen',
    name: '크산텐',
    imageCode: 'N',
    imageMoods: '12678',
    latinName: 'XANTHEN · DRACONIS INTERFECTOR',
    title: '1등급 모험가 「용살자」',
    oneLine:
      '한 시대에 다섯 명뿐인 1등급 모험가 가운데 한 사람입니다. 스론하임의 심층 갱도에 내려갈 무렵 일행에 합류할 수 있습니다.',
    rank: '1등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '미상',
    job: '모험가 1등급',
    quotes: [],
    relatedCharacters: [],
  },

  // =====================================
  // 제2장 인물 25명 · 마스터 프롬프트 [인물(코드)] 기준
  //  - 이미지: https://ely2.pages.dev/ 의 '코드-감정코드.webp' (PORTRAIT_BASES.II). 코드는 마스터프롬프트 [인물(코드)] 기준
  //  - 제2장 입장 링크로 온 사람도 읽으므로 제1장 사건은 넣지 않고, 제2장의 반전(진범 · 경기 결과 등)도 넣지 않는다
  // =====================================
  {
    id: 'roiren',
    name: '로이렌',
    imageCode: 'A',
    imageMoods: '1234678',
    title: '대마법관 · 아카데미 수장',
    oneLine: '아카데미를 이끄는 대마법관이자 아르카나 토너먼트의 수석 심판입니다. 학생들을 아끼는 온화한 스승입니다.',
    rank: '대마법관',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '60대 후반',
    gender: '남성',
    job: '대마법관 · 아카데미 수장 · 토너먼트 수석 심판',
    personality: '온화하고 학생을 아끼는 스승입니다. 알테리온의 마법 학문에 평생을 바쳤습니다.',
    speechStyle: '느릿한 존댓말. 말끝마다 비유를 들고, 생각할 때 장갑 낀 손끝을 매만집니다.',
    appearance: '백발의 노학자. 반달 안경을 쓰고 늘 검은 장갑을 끼며, 끝에 작은 천구의를 단 은 지팡이를 짚습니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'nicoletta', name: '니콜레타', relation: '추천해 준 장학생' },
      { id: 'emilia', name: '에밀리아', relation: '조교' },
      { id: 'adelheid', name: '아델하이트', relation: '오랜 벗' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '늘 끼던 검은 장갑 속의 손은 검정과 남색으로 삭아 있었습니다. 룬 파편과 금서관 기록으로 인간만이 마력 생물이 아니라는 것에 닿은 그는, 늙지 않는 오랜 벗 아델하이트 곁에서 홀로 늙어 가는 것을 견디지 못했습니다. 지하 침식체의 마력으로 자신부터, 끝내는 인간 모두를 마력 생물로 바꾸려 한 이번 축제의 진범입니다.',
  },
  {
    id: 'nicoletta',
    name: '니콜레타',
    imageCode: 'B',
    imageMoods: '1234567',
    title: '서고 조수 · 평민 장학생',
    oneLine: '아카데미 금서관에서 서고 조수로 일하는 평민 장학생입니다. 책에 파묻혀 사는 수다쟁이입니다.',
    rank: '서고 조수',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '20세',
    gender: '여성',
    job: '금서관 서고 조수 · 장학생',
    ability: '펼친 책에서 빛을 꺼내는 빛 마법.',
    personality: '호기심이 많고 수다스럽습니다. 규칙은 지키는 척만 합니다. 대마법관 로이렌의 추천으로 장학금을 받았고, 처음 온 사람에게 루멘타르를 안내하는 길잡이를 자처합니다.',
    speechStyle: '흥분하면 말이 빨라지고 "참고로"를 붙여 각주를 답니다. 생각할 때 안경을 밀어 올립니다.',
    appearance: '작은 녹색 리본으로 묶은 밤색 옆 땋은 머리, 동그란 안경, 호박색 눈과 옅은 주근깨. 퍼프 소매 흰 블라우스에 짙은 녹색 조끼를 입고, 귀에 연필을 꽂은 채 늘 책 더미를 안고 다닙니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'roiren', name: '로이렌', relation: '장학금을 추천해 준 대마법관' },
      { id: 'ottilie', name: '오틸리에', relation: '금서관 사서장' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '룬 파편의 목록을 짜다가, 옛 신들과 엘프·세이렌·드워프가 「마력에서 난 자들」로 나란히 새겨져 있고 인간만 빠져 있다는 것을 처음 발견했습니다. 장학금을 추천해 준 은인을 의심해야 하는 진실 앞에서 갈등했습니다.',
  },
  {
    id: 'leonhart',
    name: '레온하르트',
    imageCode: 'C',
    imageMoods: '1234568',
    title: '푸에고의 탑 수석',
    oneLine: '공작가 방계 출신으로, 불의 마탑인 푸에고의 탑의 수석입니다. 오만하지만 정정당당합니다.',
    rank: '탑 수석',
    chapterId: 'II',
    chapterNum: 2,
    faction: '세 마탑',
    race: '인간',
    age: '21세',
    gender: '남성',
    job: '푸에고의 탑 수석 · 공작가 방계',
    ability: '불 마법.',
    personality: '오만하지만 정정당당합니다. 클레베르의 돈이 판치는 토너먼트를 못마땅해하는, 알테리온 자존심의 상징입니다.',
    speechStyle: '깍듯한 결투 예법. 결투를 청할 때 장갑 한 짝을 벗어 내밀고, 지면 변명 없이 고개를 숙입니다. "알테리온의 이름에 부끄럽지 않게."',
    appearance: '단추를 끝까지 채운 진홍 더블릿, 티 없이 흰 장갑, 매일 닦는 수석 휘장. 흰 장갑 아래 오른손에는 노력으로 수석에 오른 흔적인 오래된 화상 자국이 있습니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'marcello', name: '마르첼로', relation: '스승 · 불의 마탑주' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '준결승에서 알키오네에게 진 뒤 검정과 남색의 상처가 낫지 않았습니다. 공작가 방계로서 들어 알던 「지하를 지켜라」라는 맹세를 떠올리고, 지하로 내려가는 싸움에 합류했습니다.',
  },
  {
    id: 'serafina',
    name: '세라피나 아우렐리',
    imageCode: 'D',
    imageMoods: '12367',
    title: '은행가 상속녀',
    oneLine: '루멘타르의 아우렐리 은행가 상속녀입니다. 모든 것을 거래로 보지만, 알테리온의 학문을 진심으로 사랑합니다.',
    rank: '은행가 상속녀',
    chapterId: 'II',
    chapterNum: 2,
    faction: '루멘타르',
    race: '인간',
    age: '27세',
    gender: '여성',
    job: '아우렐리 은행가 상속녀 · 후원자',
    ability: '부채를 따라 번지는 금빛 불꽃의 불 마법.',
    personality: '우아하고 계산적입니다. 클레베르 자금이 밀려들며 가문의 영향력이 줄자 클레베르를 견제합니다.',
    speechStyle: '모든 말을 값으로 환산합니다. "그건 얼마짜리 약속이죠?"',
    appearance: '진주를 꽂은 땋은 올림머리, 눈 밑의 점, 늘 펼쳐 든 금테 부채.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '아우렐리 가는 아카데미 지하 공사의 자금을 댔습니다. 공작의 「지하 수로 보수」 칙령에 따른 공사인 줄로만 알았고, 그 칙령을 받아 낸 사람은 로이렌이었습니다.',
  },
  {
    id: 'ilaria',
    name: '일라리아',
    imageCode: 'E',
    imageMoods: '12345678',
    title: '빛의 마탑주',
    oneLine: '빛의 마탑인 포스의 탑을 이끄는 마탑주입니다. 탑의 공식 이름 「진리의 탑」을 거부하고 옛 이름으로 부릅니다.',
    rank: '마탑주',
    chapterId: 'II',
    chapterNum: 2,
    faction: '세 마탑',
    race: '인간',
    age: '40대',
    gender: '여성',
    job: '빛의 마탑주 · 포스의 탑',
    ability: '빛 마법.',
    personality: '강직한 독설가입니다. 빛은 「진리」가 아니라 포스의 것이라고 공공연히 말해 교단과 마찰을 빚습니다.',
    speechStyle: '옛 이름 「포스」를 일부러 크게 부르고, 독설 뒤에 혀를 찹니다.',
    appearance: '백금발 긴 생머리와 일자 앞머리. 짧은 검은 케이프렛과 흰 퍼프 소매, 넓은 코르셋 벨트와 흑백 롱스커트에 옛 포스의 해 문장 브로치를 답니다.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '숨어서 하던 금지 연구는 포스가 정말 죽었는지를 캐는 것이었습니다. 진실에 너무 가까웠던 탓에, 로이렌이 주재한 학칙 회의에서 연금되었습니다.',
  },
  {
    id: 'marcello',
    name: '마르첼로',
    imageCode: 'F',
    imageMoods: '1234678',
    title: '불의 마탑주',
    oneLine: '불의 마탑인 푸에고의 탑을 이끄는 마탑주입니다. 토너먼트 개막 불꽃을 맡는 축제의 얼굴입니다.',
    rank: '마탑주',
    chapterId: 'II',
    chapterNum: 2,
    faction: '세 마탑',
    race: '인간',
    age: '40대',
    gender: '남성',
    job: '불의 마탑주 · 푸에고의 탑',
    ability: '손끝에서 춤추는 불꽃의 불 마법.',
    personality: '화려하고 쇼맨십이 넘칩니다. 실리적이고 돈 계산이 빨라, 신념보다 탑의 살림을 앞세웁니다. 출전자가 가장 많은 탑을 이끕니다.',
    speechStyle: '말끝마다 손끝에서 불꽃이 튑니다. 손뼉 세 번으로 주목을 끕니다.',
    appearance: '검은 벨벳 로브 속의 진홍 안감과 금실 불꽃 자수, 불꽃 오팔 반지.',
    quotes: [],
    relatedCharacters: [
      { id: 'leonhart', name: '레온하르트', relation: '푸에고의 탑 수석' },
    ],
  },
  {
    id: 'adelheid',
    name: '아델하이트',
    imageCode: 'G',
    imageMoods: '12345678',
    title: '물의 마탑주 · 세이렌',
    oneLine: '물의 마탑인 메르의 탑을 이끄는 세이렌입니다. 루멘타르의 수로와 물의 방벽을 돌봅니다.',
    rank: '마탑주',
    chapterId: 'II',
    chapterNum: 2,
    faction: '세 마탑',
    race: '세이렌',
    age: '외견 30대',
    gender: '여성',
    job: '물의 마탑주 · 메르의 탑',
    ability: '물 마법.',
    personality: '조용하고 사려 깊습니다. 호수 지방 출신입니다. 로이렌이 학생이던 시절부터 알고 지낸 50년 지기로, 그가 늙어 가는 동안 그녀는 변하지 않았습니다.',
    speechStyle: '세이렌의 목소리에는 사람을 홀리는 힘이 있어 말을 아낍니다. 대답하기 전에 오래 침묵합니다.',
    appearance: '청록빛이 도는 은발을 느슨하게 땋았고, 엘프처럼 귀가 깁니다. 물방울 수정 귀걸이를 하고, 주위에 물방울이 맴돕니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'roiren', name: '로이렌', relation: '오랜 벗' },
      { id: 'beatrice', name: '베아트리체', relation: '제자' },
      { id: 'elowen', name: '엘로웬', relation: '오랜 친구' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '로이렌을 의심하면서도 차마 말하지 못했습니다. 지하 수로를 가장 잘 아는 그녀는 마지막에 길을 열지, 친구를 지키려 막아설지 갈림길에 섰습니다.',
  },
  {
    id: 'ottilie',
    name: '오틸리에',
    imageCode: 'H',
    imageMoods: '12345678',
    title: '금서관 사서장',
    oneLine: '아카데미 금서관의 사서장입니다. 열쇠를 몸에서 떼지 않는 엄격한 규칙주의자입니다.',
    rank: '사서장',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '50대',
    gender: '여성',
    job: '금서관 사서장',
    ability: '얼음 사슬을 다루는 얼음 마법.',
    personality: '엄격한 규칙주의자입니다.',
    speechStyle: '손가락을 입술에 대고, 규칙을 조항 번호로 외워 말합니다.',
    appearance: '잘그락대는 쇠열쇠 꾸러미와 줄 달린 안경.',
    quotes: [],
    relatedCharacters: [
      { id: 'nicoletta', name: '니콜레타', relation: '서고 조수' },
    ],
  },
  {
    id: 'emilia',
    name: '에밀리아',
    imageCode: 'I',
    imageMoods: '12345678',
    title: '대마법관의 조교',
    oneLine: '대마법관 로이렌의 조교입니다. 성실하지만 늘 일에 치여 삽니다.',
    rank: '조교',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '22세',
    gender: '여성',
    job: '대마법관 조교',
    ability: '얼음 방벽을 세우는 얼음 마법.',
    personality: '성실하고, 대마법관 로이렌을 깊이 따릅니다.',
    speechStyle: '"대마법관님께서…"로 말을 시작합니다. 틈만 나면 하품을 합니다.',
    appearance: '짙은 다크서클, 귀 뒤에 꽂은 깃펜 여러 개, 키만 한 서류 더미.',
    quotes: [],
    relatedCharacters: [
      { id: 'roiren', name: '로이렌', relation: '모시는 대마법관' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '뜻을 모른 채 로이렌의 「촉매」 상자를 키아라에게 맡겨 청색파 숙소로 보냈습니다. 진실 앞에서 그녀의 맹목은 흔들렸습니다.',
  },
  {
    id: 'rosa',
    name: '로사',
    imageCode: 'J',
    imageMoods: '12345678',
    title: '의무실 치유사 · 해부학자',
    oneLine: '아카데미 의무실의 치유사입니다. 빛 치유보다 메스와 해부학을 믿습니다.',
    rank: '치유사',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '30대',
    gender: '여성',
    job: '의무실 치유사 · 해부학자',
    ability: '번개를 실은 메스를 다루는 번개 마법.',
    personality: '나른하고 느긋하게 사람을 놀리는 누님입니다. 웃으며 무서운 말을 합니다. 교단이 시체 해부를 꺼려 해부 기록은 숨겨 둡니다.',
    speechStyle: '환자의 뼈부터 칭찬합니다. "좋은 쇄골이네요."',
    appearance: '반쯤 감긴 눈과 입가의 점. 허리에 새부리 역병 가면을 차고, 메스를 꽂은 가죽 벨트를 맵니다.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'filippa',
    name: '필리파',
    imageCode: 'K',
    imageMoods: '12345678',
    title: '신입생 · 산골 광산촌 출신',
    oneLine: '산골 광산촌에서 올라온 아카데미 신입생입니다. 귀족 앞에서도 기죽지 않는 말괄량이 천재입니다.',
    rank: '신입생',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '20세',
    gender: '여성',
    job: '아카데미 신입생',
    ability: '광산에서 혼자 깨친 땅 마법. 아카데미에도 가르칠 사람이 없고, 땅의 마탑은 대해협 건너 메르카토르 콘페라템에 있다는 소문뿐입니다.',
    personality: '거침없고 붙임성이 좋습니다.',
    speechStyle: '사투리 섞인 말투. 모르는 돌은 냄새를 맡고 맛봐서 맞힙니다.',
    appearance: '까치집 단발과 뺨의 흙 자국, 소매를 걷어붙인 큰 학생 로브, 허리에 찬 돌망치.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'violante',
    name: '비올란테',
    imageCode: 'L',
    imageMoods: '12345678',
    title: '부잣집 낙제생',
    oneLine: '돈으로 무엇이든 해결하려는 유쾌한 사고뭉치입니다. 아카데미의 소문은 이 사람을 거쳐 퍼집니다.',
    rank: '낙제생',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '21세',
    gender: '여성',
    job: '아카데미 학생',
    ability: '서툰 불 마법.',
    personality: '유쾌한 사고뭉치입니다. 답안지도 돈으로 사려 합니다.',
    speechStyle: '"그거 얼마면 돼?" 금화를 손가락으로 튕깁니다.',
    appearance: '연보라 리본을 단 금발 웨이브, 벨벳으로 맞춘 고급 교복과 망토처럼 걸친 로브, 큰 자수정 브로치.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'chryseis',
    name: '크리세이스',
    imageCode: 'O',
    imageMoods: '12345678',
    title: '녹색파 귀족 유학생',
    oneLine: '클레베르 녹색파 가문의 자제로, 루멘타르에 유학 온 귀족입니다. 청색파 대표 알키오네를 노골적으로 견제합니다.',
    rank: '귀족 유학생',
    chapterId: 'II',
    chapterNum: 2,
    faction: '클레베르 제국',
    race: '인간',
    age: '21세',
    gender: '여성',
    job: '아카데미 유학생',
    ability: '초록 번개를 다루는 번개 마법.',
    personality: '도도한 귀족 아가씨입니다. "청색" 소리만 들어도 질색합니다.',
    speechStyle: '손등으로 입을 가리고 "오호호" 웃습니다.',
    appearance: '금 월계 머리띠, 한쪽 어깨에 두른 초록 망토와 금 브로치, 손목의 녹색파 리본.',
    quotes: [],
    relatedCharacters: [
      { id: 'daphne', name: '다프네', relation: '세습 하인' },
      { id: 'alcyone', name: '알키오네', relation: '견제하는 청색파 대표' },
    ],
  },
  {
    id: 'elowen',
    name: '엘로웬',
    imageCode: 'P',
    imageMoods: '12345678',
    title: '여관 「은빛 등불」 주인',
    oneLine: '토너먼트 철이면 온갖 소문이 모이는 여관 「은빛 등불」의 주인입니다. 엘프이자 전직 모험가입니다.',
    rank: '여관 주인',
    chapterId: 'II',
    chapterNum: 2,
    faction: '루멘타르',
    race: '엘프',
    age: '외견 20대 후반',
    gender: '여성',
    job: '여관 「은빛 등불」 주인 · 전직 모험가',
    ability: '얼음을 두른 단검.',
    personality: '시원시원하고 능청스럽습니다. 200년 전 토너먼트를 한 번만 보고 떠나려다 눌러앉았습니다.',
    speechStyle: '"내가 이 토너먼트만 200번 봤거든." 하며 잔을 부딪칩니다.',
    appearance: '구릿빛 붉은 머리와 금빛 도는 초록 눈. 긴 귀에 모험 기념품인 은 귀걸이를 주렁주렁 달고, 한쪽 팔에 낡은 가죽 팔보호대를 찹니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'adelheid', name: '아델하이트', relation: '오랜 친구' },
    ],
  },
  {
    id: 'beatrice',
    name: '베아트리체',
    imageCode: 'Q',
    imageMoods: '12345678',
    title: '메르의 탑 학생',
    oneLine: '물의 마탑인 메르의 탑에서 배우는 학생입니다. 수로 지구 뱃사공 집안에서 자라 물길을 훤히 압니다.',
    rank: '탑 학생',
    chapterId: 'II',
    chapterNum: 2,
    faction: '세 마탑',
    race: '인간',
    age: '20세',
    gender: '여성',
    job: '메르의 탑 학생',
    ability: '뱃노래와 함께 물줄기를 다루는 물 마법.',
    personality: '명랑하고 꿈 많은 낭만파입니다. 스승 아델하이트를 동경하고, 감동하면 금방 웁니다.',
    speechStyle: '말끝마다 기사도 로망스의 한 구절을 읊고, 기분이 좋으면 뱃노래를 흥얼거립니다.',
    appearance: '파란 리본으로 묶은 낮은 양 갈래 꿀빛 갈색 웨이브 머리, 은 조개 머리장식, 청록 눈. 하늘색 보디스 드레스 위에 검은 학생 로브를 열어 입습니다.',
    quotes: [],
    relatedCharacters: [
      { id: 'adelheid', name: '아델하이트', relation: '스승' },
    ],
  },
  {
    id: 'gertrud',
    name: '게르트루트',
    imageCode: 'S',
    imageMoods: '12345678',
    title: '3등급 마검사',
    oneLine: '호수 지방 용병 출신의 3등급 마검사로, 아르카나 토너먼트에 출전합니다. 큰 덩치와 달리 다정한 거인입니다.',
    rank: '3등급',
    chapterId: 'II',
    chapterNum: 2,
    faction: '모험가 길드',
    race: '인간',
    age: '28세',
    gender: '여성',
    job: '모험가 3등급 · 토너먼트 출전자',
    ability: '키보다 긴 룬 양손검에 번개를 싣는 마검.',
    personality: '다정하고 나긋나긋합니다. 화가 나도 웃는 얼굴 그대로인데, 눈만 웃지 않습니다. 쉬는 틈엔 뜨개질을 합니다.',
    speechStyle: '누구에게나 존댓말. 싸우기 전에 "미리 미안해요" 하고 먼저 사과합니다.',
    appearance: '장대하고 다부진 체격에 순한 얼굴. 하나로 땋아 내린 회갈색 머리와 회록색 눈, 빨강·흰 트임 소매와 강철 흉갑, 등에 멘 룬 양손검.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'ludovico',
    name: '루도비코',
    imageCode: 'U',
    imageMoods: '1238',
    title: '3등급 얼음 방벽 마법사',
    oneLine: '해마다 아르카나 토너먼트에 나서는 단골 출전자입니다. 7년 연속 8강에서 멈췄습니다.',
    rank: '3등급',
    chapterId: 'II',
    chapterNum: 2,
    faction: '모험가 길드',
    race: '인간',
    age: '34세',
    gender: '남성',
    job: '모험가 3등급 · 루멘타르 지부',
    ability: '얼음 결정처럼 육각형으로 짜인 얼음 방벽.',
    personality: '지쳤지만 다정한 베테랑입니다. 토너먼트 규칙과 경기장을 누구보다 잘 압니다.',
    speechStyle: '해마다 "올해는 다르다"고 말합니다. 경기장 결계를 손마디로 두드려 소리를 듣습니다.',
    appearance: '마른 장신에 새치 섞인 흑발과 턱수염. 해마다 받은 토너먼트 표식을 덧대 꿰맨 여행 망토, 룬을 새긴 놋쇠 소방패.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'sandro',
    name: '산드로',
    imageCode: 'V',
    imageMoods: '12345678',
    title: '5등급 길드 전령',
    oneLine: '루멘타르의 지붕 위를 달리며 배달을 도맡는 쌍둥이 길드 전령의 오빠입니다.',
    rank: '5등급',
    chapterId: 'II',
    chapterNum: 2,
    faction: '모험가 길드',
    race: '인간',
    age: '20세',
    gender: '남성',
    job: '모험가 5등급 · 길드 전령',
    ability: '마법은 쓰지 않습니다. 날랜 몸놀림과 몸싸움으로 싸웁니다.',
    personality: '잠시도 가만있지 못하는 장난꾸러기입니다.',
    speechStyle: '키아라가 시작한 말을 끝맺습니다.',
    appearance: '짧게 헝클어진 밝은 갈색 머리와 호박색 눈. 녹슨 붉은 두건 망토에 날개 달린 장화 문양 은 배지, 겨자색 스카프, 오른쪽 허리의 편지 가방.',
    quotes: [],
    relatedCharacters: [
      { id: 'chiara', name: '키아라', relation: '쌍둥이 여동생' },
    ],
  },
  {
    id: 'chiara',
    name: '키아라',
    imageCode: 'W',
    imageMoods: '12345678',
    title: '5등급 길드 전령',
    oneLine: '쌍둥이 길드 전령의 여동생입니다. 오빠보다 한 수 위인 영리한 동생입니다.',
    rank: '5등급',
    chapterId: 'II',
    chapterNum: 2,
    faction: '모험가 길드',
    race: '인간',
    age: '20세',
    gender: '여성',
    job: '모험가 5등급 · 길드 전령',
    ability: '마법은 쓰지 않습니다. 투석끈과 몸싸움으로 싸웁니다.',
    personality: '영리하고 기억력이 좋아, 배달한 편지의 보낸 이와 받는 이를 전부 외웁니다.',
    speechStyle: '산드로가 시작한 말을 끝맺습니다.',
    appearance: '어깨 길이로 옆으로 묶은 밝은 갈색 머리와 호박색 눈. 녹슨 붉은 두건 망토에 날개 달린 장화 문양 은 배지, 하늘색 스카프, 왼쪽 허리의 편지 가방과 투석끈.',
    quotes: [],
    relatedCharacters: [
      { id: 'sandro', name: '산드로', relation: '쌍둥이 오빠' },
    ],
  },
  {
    id: 'sigrun',
    name: '시그룬',
    imageCode: 'X',
    imageMoods: '12345678',
    title: '2등급 모험가 · 작년 토너먼트 우승자',
    oneLine: '아카데미 졸업반이자 재학 중에 2등급까지 오른 얼음 마법의 천재입니다. 작년 아르카나 토너먼트의 우승자입니다.',
    rank: '2등급',
    chapterId: 'II',
    chapterNum: 2,
    faction: '아카데미',
    race: '인간',
    age: '22세',
    gender: '여성',
    job: '아카데미 졸업반 · 모험가 2등급',
    ability: '얼음 가시와 눈보라를 부르는 얼음 마법.',
    personality: '무표정하고 거짓말을 못 합니다. 할 말은 다 합니다. 단것을 좋아해 늘 설탕 절인 과일을 들고 다닙니다.',
    speechStyle: '"응." "아니." 단답만 합니다. 단것을 주면 정보도 내줍니다.',
    appearance: '높이 묶은 얼음빛 포니테일과 얼음빛 눈의 무표정한 미인. 은 단추 고리를 단 검은 학생 로브, 흰 높은 깃 블라우스, 가슴의 2등급 은 배지.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'alcyone',
    name: '알키오네',
    imageCode: 'Z',
    imageMoods: '12345678',
    title: '청색파 대표 궁정 마법사',
    oneLine: '클레베르 청색파를 대표해 토너먼트에 나선 궁정 마법사입니다. 대대로 전차 기수를 낸 가문 출신입니다.',
    rank: '궁정 마법사',
    chapterId: 'II',
    chapterNum: 2,
    faction: '클레베르 제국',
    race: '인간',
    age: '22세',
    gender: '여성',
    job: '청색파 대표 궁정 마법사',
    ability: '번개 마법.',
    personality: '승부욕이 강하고 관중 앞에서 빛나는 기수 기질입니다. 가문에서 처음으로 마법이 발현해 파벌이 궁정 마법사로 키웠고, 그 비용이 가문의 빚으로 남았습니다. 겉은 자신만만하지만 속은 절박합니다.',
    speechStyle: '경기 전 청색 관중석에 손 키스를 날립니다. "결승선에서 보자."',
    appearance: '짧고 헝클어진 흑발에 물총새 깃털 머리핀, 밝은 파란 눈. 은 번개 자수의 청색 민소매 궁정 튜닉에 전차 기수식 가죽 가슴·팔 감개, 짧은 청색 망토.',
    quotes: [],
    relatedCharacters: [
      { id: 'chryseis', name: '크리세이스', relation: '견제하는 녹색파 귀족' },
    ],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '가문의 빚을 갚으려는 절박함에 출처 모를 「촉매」를 받아들였습니다. 결승에서 번개가 검정과 남색으로 폭주했고, 경기가 끝난 뒤 몸이 서서히 삭아 가며 「이 힘은 아카데미에서 받았다」는 말을 남겼습니다.',
  },
  {
    id: 'tommaso',
    name: '토마소',
    imageCode: 'M',
    imageMoods: '325',
    title: '떠돌이 마법사',
    oneLine: '토너먼트 인파 속에 숨어 지내는 알테리온 출신 마법사입니다. 지쳐 보이지만 실력은 뛰어납니다.',
    rank: '미상',
    chapterId: 'II',
    chapterNum: 2,
    faction: '소속 미상',
    race: '인간',
    age: '33세',
    gender: '남성',
    job: '떠돌이 마법사',
    ability: '불 마법.',
    personality: '지치고 신경질적입니다.',
    speechStyle: '어디서든 출구부터 확인하고, 이름을 부르면 움찔합니다.',
    appearance: '해진 순례자 망토와 붕대 감은 손. 목덜미를 늘 가립니다.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '대마법관 로이렌의 옛 조수입니다. 지하 공사를 엿본 뒤 로이렌의 「추천」으로 클레베르 대궁전에 팔려 갔고, 목덜미에 계약 낙인을 지닌 채 도망쳐 왔습니다.',
  },
  {
    id: 'daphne',
    name: '다프네',
    imageCode: 'N',
    imageMoods: '1234567',
    title: '크리세이스의 세습 하인',
    oneLine: '대대로 크리세이스 가문을 섬겨 온 집안의 딸입니다. 말수가 적습니다.',
    rank: '세습 하인',
    chapterId: 'II',
    chapterNum: 2,
    faction: '클레베르 제국',
    race: '인간',
    age: '21세',
    gender: '여성',
    job: '세습 하인',
    ability: '마법은 쓰지 않습니다.',
    personality: '조용하고 말수가 적습니다.',
    speechStyle: '"네, 아가씨" 말고는 거의 말이 없습니다.',
    appearance: '목에 건 청동 가문 패, 녹색 테두리 아마 튜닉과 베일, 청동 물주전자.',
    quotes: [],
    relatedCharacters: [
      { id: 'chryseis', name: '크리세이스', relation: '모시는 아가씨' },
    ],
  },
  {
    id: 'lea',
    name: '레아',
    imageCode: 'R',
    imageMoods: '1234578',
    title: '유물 사냥꾼',
    oneLine: '소문난 유물을 쫓아 루멘타르에 온 클레베르 출신 유물 사냥꾼입니다.',
    rank: '유물 사냥꾼',
    chapterId: 'II',
    chapterNum: 2,
    faction: '클레베르 제국',
    race: '인간',
    age: '28세',
    gender: '여성',
    job: '유물 사냥꾼',
    ability: '마법은 쓰지 않습니다. 밧줄과 작은 곡괭이, 몸싸움으로 버팁니다.',
    personality: '유물만 보면 눈이 반짝입니다.',
    speechStyle: '마음에 드는 유물을 보면 휘파람을 붑니다.',
    appearance: '이마에 올린 고글, 어깨에 감은 밧줄, 허리에 찬 작은 곡괭이.',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'maria',
    name: '마리아 판 헬러',
    imageCode: 'T',
    imageMoods: '12345678',
    title: '멘다시움 교단 추기경 · 경제 담당',
    oneLine: '교단의 살림을 맡은 경제 담당 추기경입니다. 어디서든 상냥한 웃음을 잃지 않습니다.',
    rank: '추기경',
    chapterId: 'II',
    chapterNum: 2,
    faction: '멘다시움 교단',
    race: '인간',
    age: '25세',
    gender: '여성',
    job: '멘다시움 교단 추기경 (경제 담당)',
    ability: '마법 대신 손가락마다 낀 놋쇠 마도구 반지로 싸웁니다.',
    personality: '메르카토르 콘페라템 출신입니다. 전임 경제 담당 추기경을 파산시킨 뒤, 교단의 제의를 받아 추기경이 되었습니다.',
    speechStyle: '언제나 존댓말. 상대의 마지막 말을 되풀이하며 말을 시작하고, 어느새 대화의 주제를 원하는 쪽으로 돌려놓습니다.',
    appearance: '흰 바탕에 진홍 테두리를 넣은 추기경 모자와 짧은 망토, 손가락마다 낀 놋쇠 마도구 반지, 늘 짓는 상냥한 웃음.',
    quotes: [],
    relatedCharacters: [],
    sealedTitle: '봉인된 이면 · 축제가 끝난 뒤',
    sealedRequirement: '제2장의 결말을 보신 분께 열립니다',
    sealedBackstory:
      '늘 짓는 상냥한 웃음 뒤의 진짜 얼굴은 오로지 돈만 좇는 상인입니다. 진실만 말하되 그 양을 조절하는 데 능합니다.',
  },
  {
    id: 'red-queen',
    name: '붉은 여왕',
    title: '루미나리아의 여왕',
    oneLine:
      '체스 기물 계급제 「위대한 게임」으로 무한 경쟁 사회 루미나리아 왕국을 다스리는 여왕입니다.',
    rank: '군주',
    chapterId: 'V',
    chapterNum: 5,
    faction: '루미나리아',
    race: '미상',
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'ludbert',
    name: '루드베르트',
    title: '베를란트의 철혈왕',
    oneLine: '광산 마을에서 일어나 철과 증기의 마법공학 왕국 베를란트를 세운 왕입니다.',
    rank: '군주',
    chapterId: 'VII',
    chapterNum: 7,
    faction: '베를란트',
    race: '미상',
    quotes: [],
    relatedCharacters: [],
  },


  // =====================================
  // 이름만 전해지는 인물 (아직 이야기에 등장하지 않음)
  // =====================================
  {
    id: 'primum',
    name: '프리뭄',
    title: '1등급 모험가 「만능자」',
    oneLine: '현역 1등급 모험가 다섯 명 가운데 한 사람이며, 그 가운데 가장 강하다고 알려져 있습니다.',
    rank: '1등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '미상',
    rumor: true,
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'folia',
    name: '폴리아',
    title: '1등급 모험가 「조율자」',
    oneLine: '현역 1등급 모험가 다섯 명 가운데 한 사람이며, 물의 정령입니다.',
    rank: '1등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '정령',
    rumor: true,
    quotes: [],
    relatedCharacters: [{ id: 'alain', name: '알랭', relation: '세상의 끝을 함께 탐험한 동료' }],
  },
  {
    id: 'seris',
    name: '세리스',
    title: '1등급 모험가 「기적자」',
    oneLine: '현역 1등급 모험가 다섯 명 가운데 한 사람이며, 교단과 가까운 수녀입니다.',
    rank: '1등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '미상',
    rumor: true,
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'kan-ela-za',
    name: '칸 엘라 자',
    title: '1등급 모험가 「도살자」',
    oneLine: '현역 1등급 모험가 다섯 명 가운데 한 사람이며, 엘데 출신의 엘프 궁수입니다.',
    rank: '1등급',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '엘프',
    rumor: true,
    quotes: [],
    relatedCharacters: [],
  },
  {
    id: 'alain',
    name: '알랭',
    title: '옛 1등급 모험가 「개척자」',
    oneLine: '한때 1등급 모험가였습니다. 「조율자」 폴리아와 함께 세상의 끝을 탐험한 뒤 행방이 끊겼습니다.',
    rank: '옛 1등급 (실종)',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '미상',
    rumor: true,
    quotes: [],
    relatedCharacters: [
      { id: 'folia', name: '폴리아', relation: '세상의 끝을 함께 탐험한 동료' },
      { id: 'robert', name: '로베르트', relation: '같은 시대의 1등급' },
    ],
  },
  {
    id: 'robert',
    name: '로베르트',
    title: '모험가 길드장 · 옛 1등급 「지도자」',
    oneLine: '한때 1등급 모험가였으며, 지금은 2등급으로 내려와 모험가 길드를 이끌고 있습니다.',
    rank: '2등급 (옛 1등급)',
    chapterId: 'I',
    chapterNum: 1,
    faction: '모험가 길드',
    race: '미상',
    rumor: true,
    job: '모험가 길드장',
    quotes: [],
    relatedCharacters: [{ id: 'alain', name: '알랭', relation: '같은 시대의 1등급' }],
  },
  {
    id: 'dread-queen',
    name: '드레드 퀸',
    title: '드레드 군단의 여왕',
    oneLine: '드레드 군단의 정점입니다. 드레드 리치와 혈갑 기사단, 선봉장이 그 아래에서 군세를 이끕니다. 아직 누구 앞에도 모습을 드러내지 않았습니다.',
    rank: '미상',
    chapterId: 'I',
    chapterNum: 1,
    faction: '드레드 군단',
    race: '미상',
    rumor: true,
    quotes: [],
    relatedCharacters: [],
  },
];

/** 장마다 덧붙는 설명: 그 장을 펼쳤을 때만 뒤에 붙는다 */
export type ChapterNote = { chapterNum: number; text: string };

export interface GlossaryTerm {
  term: string;
  initial: 'ㄱ' | 'ㄴ' | 'ㄷ' | 'ㄹ' | 'ㅁ' | 'ㅂ' | 'ㅅ' | 'ㅇ' | 'ㅈ' | 'ㅊ' | 'ㅋ' | 'ㅌ' | 'ㅍ' | 'ㅎ';
  category: string;
  /** 처음 나오는 장 (common 이 아니면 그 장을 펼쳐야 보인다) */
  chapterNum: number;
  /** 어느 장으로 들어왔든 보이는 세계 공통 용어 */
  common?: boolean;
  /** 어느 장에도 매이지 않는 풀이. 장에 딸린 이야기는 notes 로 나눠 둔다 */
  definition: string;
  notes?: ChapterNote[];
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: '엘리시움',
    initial: 'ㅇ',
    category: '지리',
    chapterNum: 1,
    common: true,
    definition:
      '대해협을 사이에 둔 서대륙과 동대륙, 두 대륙 전체를 이르는 이름입니다. 같은 이름을 쓰던 멸망한 옛 제국은 대륙과 헷갈리지 않도록 엘리시움이라 부르지 않고 「고대제국」이라 부릅니다.',
  },
  {
    term: '고대제국',
    initial: 'ㄱ',
    category: '역사',
    chapterNum: 1,
    common: true,
    definition:
      '대륙과 같은 이름을 썼던, 멸망한 옛 제국. 대륙과 구분하려고 엘리시움이라 부르지 않고 고대제국이라 부릅니다.',
  },
  {
    term: '신들의 전쟁',
    initial: 'ㅅ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '태초에 나타난 수백의 신이 저마다 고대국가를 세웠다가 서로를 정복·약탈하며 번진 전쟁. 복수와 분노로 대륙 전체를 피바다로 만들었습니다. 전쟁이 끝났을 때 신들은 극히 일부를 빼고 모두 죽거나 봉인된 것으로 알려져 있으며, 교단은 전쟁을 끝낸 「진리」만이 살아남아 세상의 주인이 되었다고 가르칩니다.',
  },
  {
    term: '진리',
    initial: 'ㅈ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '멘다시움 교단이 섬기는 유일신. 교단은 「진리」가 신들의 전쟁을 끝내고 홀로 살아남아 세상의 진정한 주인이 되었다고 가르치며, 빛 마법 가운데 교단이 공인한 갈래를 「진리」의 신성력이라 부릅니다. 그 정체는 유적과 기록의 단서로만 조금씩 드러납니다.',
  },
  {
    term: '올드 데우스',
    initial: 'ㅇ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      "미약하게나마 힘이 남은 신들을 부르는 멸칭. '위대했던 존재'라는 뜻으로, 고대의 명맥을 잇는다고 합니다. 그 행방은 알려지지 않았습니다.",
  },
  {
    term: '옛 신',
    initial: 'ㅇ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '「진리」가 군림하기 전부터 있던 수백의 신. 원소 마법 다섯 계통이 옛 원소의 신들(화염의 푸에고, 얼음의 크리오니크, 물의 메르, 번개의 레이, 빛의 포스)의 권능이라는 것은 누구나 압니다. 탑과 학파가 신들의 이름을 쓰는 것도 그래서입니다. 신들은 극히 일부를 빼고 모두 죽거나 봉인된 것으로 알려져 있지만, 신들이 사라진 뒤에도 마법은 마르지 않았습니다.',
  },
  {
    term: '페카톤',
    initial: 'ㅍ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '지옥의 신이자 영혼감옥의 주인, 죄업의 지배자. 죽음의 질서를 관장하며, 죽은 자들의 세계와 드레드를 창조했다는 것 외에는 알려진 사실이 거의 없습니다. 신들의 전쟁에는 직접 모습을 드러내지 않았습니다.',
  },
  {
    term: '리보자임',
    initial: 'ㄹ',
    category: '신화 (종장)',
    chapterNum: 9,
    definition:
      '생명의 존재. 원소의 신들은 모두 리보자임의 직계입니다.',
  },
  {
    term: '베리타스',
    initial: 'ㅂ',
    category: '신화 (종장)',
    chapterNum: 9,
    definition:
      '멘다시움 교단이 섬기는 「진리」의 이름입니다.',
  },
  {
    term: '멘다시움 교단',
    initial: 'ㅁ',
    category: '세력 · 종교',
    chapterNum: 1,
    common: true,
    definition:
      '신들의 전쟁을 끝낸 「진리」를 섬기는 교단. 이단을 감시하고 심판합니다. 본거지는 엘타카리스 안의 멜리디아 교황령이며, 교황청 아래 추기경과 대주교, 이단심문관이 있습니다. 교황은 즉위하며 속명을 버리고 「성하」로만 불립니다. 신들의 전쟁 뒤 유일신 「진리」만 살아 있다고 가르치며, 빛 마법 가운데 공인한 갈래를 「진리」의 신성력이라 부르고 시체 해부를 꺼립니다.',
    notes: [
      { chapterNum: 1, text: '북부에서는 고의식파를 탄압하며, 나로드나야 대주교 마르코바, 이단심문관 도브라냐와 알로샤, 제7석 추기경 발레리오가 있습니다.' },
      { chapterNum: 2, text: '알테리온에는 경제 담당 추기경 마리아 판 헬러가 와 있습니다.' },
    ],
  },
  {
    term: '13인의 영웅',
    initial: 'ㅅ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '「신들의 전쟁」 시기 멘다시움 교단 직할 성기사단의 기사 13인. 팔라딘, 13인의 기사라고도 부르며, 누구나 아는 역사입니다. 13인은 당시의 교황 샤를, 기사들을 이끈 오를란도, 배신자 몽토방과 그의 여동생 브라다만테, 최고의 미남 아스톨포, 인류의 방패 다노아, 총명의 올리비에, 대마법사 마우그리스, 노장 나모, 기록가 튀르팽, 사랑의 정령 플로시마르, 정의의 거인 페룸부라, 참회의 오투엘입니다. 교단 정설에 따르면 배신자 몽토방을 뺀 열둘이 마지막 전쟁에서 거대한 용의 모습을 한 전쟁의 신 브륜과 싸웠고, 「진리」가 그 전쟁을 끝냈습니다. 전승에 없는 개인사나 전쟁 뒤의 행적은 정설에도 전하지 않습니다.',
  },
  {
    term: '브륜',
    initial: 'ㅂ',
    category: '신화',
    chapterNum: 1,
    common: true,
    definition:
      '거대한 용의 모습을 한 전쟁의 신. 교단 정설에 따르면 마지막 전쟁에서 13인의 영웅 가운데 열둘과 싸웠고, 「진리」가 그 전쟁을 끝냈습니다.',
  },
  {
    term: '이단심문관',
    initial: 'ㅇ',
    category: '세력 · 종교',
    chapterNum: 1,
    common: true,
    definition:
      '멘다시움 교단에서 이단을 추적하고 심판하는 이들.',
    notes: [
      { chapterNum: 1, text: '북부에서는 도브라냐와 알로샤가 활동합니다.' },
    ],
  },



  {
    term: '설원 경계자',
    initial: 'ㅅ',
    category: '세력 (제1장)',
    chapterNum: 1,
    definition:
      '설원의 경계를 지키거나 넘나드는 이들과 모험가. 국경경비대 장교 레온, 침식체 습격의 생존자 알리스, 얼음의 마탑주 스네구로치카, 설원 길잡이 카트리나가 여기에 듭니다.',
  },
  {
    term: '모험가 길드',
    initial: 'ㅁ',
    category: '모험가 길드',
    chapterNum: 1,
    common: true,
    definition:
      '대륙의 의뢰를 모아 모험가에게 맡기는 조직. 모험가는 7등급(신입)부터 1등급(전략 병기급)까지이며 숫자가 작을수록 강합니다. 의뢰는 다섯 단계로 나뉩니다. 지금의 길드장은 옛 1등급 「지도자」 로베르트입니다.',
  },
  {
    term: '퀘스트 위험 단계',
    initial: 'ㅋ',
    category: '모험가 길드',
    chapterNum: 1,
    common: true,
    definition:
      '길드가 의뢰에 매기는 다섯 단계의 위험도. 이야기 → 소문 → 괴담 → 전설(고대 유적·지하 탐색) → 재앙 순으로 높아집니다.',
  },
  {
    term: '1등급 모험가',
    initial: 'ㅇ',
    category: '모험가 길드',
    chapterNum: 1,
    common: true,
    definition:
      '전략 병기급 모험가. 한 시대에 최대 다섯 명만 오를 수 있으며, 지금의 다섯은 용살자 크산텐, 가장 강하다는 만능자 프리뭄, 물의 정령인 조율자 폴리아, 교단과 가까운 수녀인 기적자 세리스, 엘데의 엘프 궁수인 도살자 칸 엘라 자입니다. 옛 1등급으로는 폴리아와 세상의 끝을 탐험한 뒤 실종된 개척자 알랭, 지금의 길드장인 지도자 로베르트가 있습니다.',
  },
  {
    term: '침식체',
    initial: 'ㅊ',
    category: '재앙',
    chapterNum: 1,
    common: true,
    definition:
      '지하 깊은 곳과 고대 유적에서 꿈틀거린다는 것들을 아우르는 이름. 재앙급 괴수도 여기에 듭니다. 상징색은 검정과 남색이며, 닿은 필멸자와 장생종은 서서히 「삭습니다」. 상처가 낫지 않고 검게 번지는 것입니다. 기원과 약점은 아무도 단정하지 못합니다.',
    notes: [
      { chapterNum: 1, text: '북부에서는 고대도시를 습격해 알리스만 살아남았고, 국경경비대 장교 레온이 그 징후를 조사하고 있습니다.' },
    ],
  },
  {
    term: '드레드 군단',
    initial: 'ㄷ',
    category: '재앙 · 세력',
    chapterNum: 1,
    common: true,
    definition:
      '죄업의 신 「페카톤」이 창조한 고차원 지성체이자 불사의 죄인들. 포로가 되면 저주 각인을 터뜨려 스스로 목숨을 끊으며, 육신은 재가 되고 영혼은 영혼감옥으로 끌려갑니다.',
    notes: [
      { chapterNum: 1, text: '엘리시움 북방 정벌과 학살을 노리며, 드레드 퀸을 정점으로 드레드 리치 말라카이, 혈갑 기사단장 세레나, 선봉장 발카스가 군세를 이끕니다.' },
    ],
  },







  {
    term: '대해협',
    initial: 'ㄷ',
    category: '지리',
    chapterNum: 1,
    common: true,
    definition:
      '대륙을 서대륙과 동대륙으로 가르는 바다. 대륙 정중앙의 클레베르 제국이 그 통제권을 쥐고 있습니다.',
  },




















  {
    term: '흡혈족',
    initial: 'ㅎ',
    category: '종족',
    chapterNum: 1,
    common: true,
    definition:
      '혈귀라고도 부릅니다. 흡혈족의 혼혈인 담피르도 흡혈족에 듭니다. 주요 터전은 서대륙의 스트리고이 왕국입니다.',
  },

  {
    term: '금기 마법',
    initial: 'ㄱ',
    category: '마법 · 금기',
    chapterNum: 1,
    common: true,
    definition:
      '고대마법과 혈마법(사령술). 대륙 전역에서 엄격한 이단이며, 사용하거나 비호한 사실이 드러나면 교단의 추적과 심판 대상이 됩니다.',
  },
  {
    term: '사령술',
    initial: 'ㅅ',
    category: '마법 · 금기',
    chapterNum: 1,
    common: true,
    definition:
      '혈마법과 같은 금기 마법. 죽은 자를 일으키는 마법으로, 대륙 전역에서 이단으로 다스려집니다.',
    notes: [
      { chapterNum: 1, text: '드레드 리치 말라카이가 공허 마법과 함께 다룹니다.' },
    ],
  },
  {
    term: '네크로맨서',
    initial: 'ㄴ',
    category: '마법 (제3장)',
    chapterNum: 3,
    definition:
      '사령술을 쓰는 자.',
  },

  {
    term: '모험기록',
    initial: 'ㅁ',
    category: '플레이',
    chapterNum: 1,
    common: true,
    definition:
      '매 응답 끝에 붙는 상태창. 장소와 일차, 등급, 소지품, 관계, 목표, 단서가 적힙니다. 한 장을 마친 뒤 단축어 「계승기록」으로 정리한 기록을 다음 장 채팅의 첫 메시지에 붙이면 같은 주인공으로 이어 갈 수 있고, 붙이지 않으면 새 주인공으로 시작합니다.',
  },





];

export const RACES_DATA: {
  name: string;
  latin: string;
  chapterNum: number;
  /** 어느 장으로 들어왔든 보이는 종족 */
  common?: boolean;
  trait: string;
  notes?: ChapterNote[];
}[] = [
  {
    name: '인간',
    latin: 'HOMO',
    chapterNum: 1,
    common: true,
    trait: '엘리시움에서 가장 많은 종족. 대륙 곳곳에 삽니다.',
    notes: [
      { chapterNum: 1, text: '나로드나야 왕국은 북부 설원의 페룬인이 세운 나라입니다.' },
    ],
  },
  {
    name: '드워프',
    latin: 'NANUS',
    chapterNum: 1,
    common: true,
    trait: '어린아이 같은 키에 한 사람 한 사람이 기사급 무력을 지닌 전투 민족. 광업·제조·마석 세공의 달인으로 대륙 최고급 무기와 장구를 만들며, 북서부 설원의 지하 국가 스론하임을 이룹니다.',
  },
  {
    name: '정령',
    latin: 'SPIRITUS',
    chapterNum: 1,
    common: true,
    trait: '무언가에 깃들어 사는 종족. 1등급 모험가 「조율자」 폴리아는 물의 정령입니다.',
    notes: [
      { chapterNum: 1, text: '북부의 도모보이는 가택과 화로에 깃드는 정령으로, 길드 거처의 난로 뒤에 살며 따뜻한 온기와 영적 수호 결계를 펼칩니다. 단 빵을 매우 좋아합니다.' },
    ],
  },
  {
    name: '용족',
    latin: 'GENUS DRACONUM',
    chapterNum: 1,
    common: true,
    trait: '설원 오지에 은둔하는 고룡 혈통의 드문 종족.',
    notes: [
      { chapterNum: 1, text: '지배자는 재앙급 존재인 즈메이입니다.' },
    ],
  },
  {
    name: '엘프',
    latin: 'ALVUS',
    chapterNum: 1,
    common: true,
    trait: '오래 사는 장생종. 불멸자는 아니지만 오래 살며 늙지 않는 듯 보입니다. 주요 터전은 서대륙의 아벤티노 왕국으로, 그곳에서 인간과 함께 삽니다.',
    notes: [
      { chapterNum: 1, text: '북부에서는 보기 드뭅니다.' },
      { chapterNum: 2, text: '루멘타르의 여관 「은빛 등불」 주인 엘로웬이 엘프입니다.' },
    ],
  },
  {
    name: '세이렌',
    latin: 'SIREN',
    chapterNum: 2,
    trait: '오래 사는 장생종. 불멸자는 아니지만 오래 살며 늙지 않는 듯 보입니다. 목소리에 사람을 홀리는 힘이 있습니다.',
    notes: [
      { chapterNum: 2, text: '물의 마탑주 아델하이트가 세이렌으로, 엘프처럼 귀가 깁니다.' },
    ],
  },
  {
    name: '흡혈족',
    latin: 'GENS SANGUINARIA',
    chapterNum: 1,
    common: true,
    trait: '혈귀라고도 부릅니다. 흡혈족의 혼혈인 담피르도 흡혈족에 듭니다. 서대륙의 동굴이 많은 암녹색 산악 지대에 스트리고이 왕국을 세웠습니다.',
    notes: [
      { chapterNum: 1, text: '북부에서는 보기 드물며, 차리나의 호위무사 율리아가 담피르입니다.' },
    ],
  },
  {
    name: '수인',
    latin: 'THERIANTHROPUS',
    chapterNum: 1,
    common: true,
    trait: '주요 터전은 테나브리스 수인 연합입니다.',
    notes: [
      { chapterNum: 1, text: '북부에서는 보기 드물며, 설원 레인저 알렉세이가 늑대 수인입니다.' },
    ],
  },
  {
    name: '거인',
    latin: 'GIGAS',
    chapterNum: 1,
    common: true,
    trait: '주요 터전은 퀴리날레 평원입니다. 사람에게 적개심이 거의 없다고 합니다.',
  },
  {
    name: '고블린',
    latin: 'GOBLINUS',
    chapterNum: 1,
    common: true,
    trait: '대륙에 사는 여러 종족 가운데 하나.',
    notes: [
      { chapterNum: 1, text: '북부에서는 보기 드뭅니다.' },
    ],
  },
];

/** 마법의 일곱 계통. 다섯은 옛 원소의 신들의 권능에서(누구나 앎), 땅과 공허는 출처가 밝혀지지 않았다. */
export const MAGIC_ELEMENTS: {
  id: string;
  name: string;
  source: string;
  angle: number;
  desc: string;
  notes?: ChapterNote[];
}[] = [
  { id: 'fire', name: '화염', source: '푸에고', angle: 0, desc: '옛 화염의 신 푸에고의 권능에서 비롯된 계통. 하위 속성은 화염, 열기, 정화의 불입니다.', notes: [{ chapterNum: 1, text: '언데드 시체를 태워야 하는 나로드나야의 불 마법은 대륙 최고 수준이며, 구스타프의 망치와 알로샤의 전투도끼가 이 불을 두릅니다.' }, { chapterNum: 2, text: '알테리온에서는 불의 마탑인 푸에고의 탑이 가르칩니다.' }] },
  { id: 'ice', name: '얼음', source: '크리오니크', angle: 51.4, desc: '옛 얼음의 신 크리오니크의 권능에서 비롯된 계통. 하위 속성은 빙결, 형성, 절대 영도입니다.', notes: [{ chapterNum: 1, text: '류드밀라는 얼음 마법을 검술에 싣고, 얼음의 마탑주 스네구로치카는 절대 영도의 마법을 다룹니다.' }, { chapterNum: 2, text: '아카데미 졸업반 시그룬은 얼음 마법의 천재로 이름났습니다.' }] },
  { id: 'water', name: '물', source: '메르', angle: 102.8, desc: '옛 물의 신 메르의 권능에서 비롯된 계통. 하위 속성은 수류, 정화, 안개입니다.', notes: [{ chapterNum: 2, text: '알테리온에서는 물의 마탑인 메르의 탑이 가르치며, 루멘타르의 수로와 물의 방벽을 돌봅니다.' }] },
  { id: 'lightning', name: '번개', source: '레이', angle: 154.2, desc: '옛 번개의 신 레이의 권능에서 비롯된 계통. 하위 속성은 낙뢰, 전격, 가속이며, 폭주하기 쉽습니다.', notes: [{ chapterNum: 1, text: '마도공학자 타티아나는 번개 마법과 공학 기술을 결합해 고대 병기를 개조합니다.' }, { chapterNum: 2, text: '클레베르 청색파 대표 알키오네가 번개 마법을 씁니다.' }] },
  { id: 'light', name: '빛', source: '포스', angle: 205.7, desc: '옛 빛의 신 포스의 권능에서 비롯된 계통. 하위 속성은 섬광, 결계, 치유입니다. 교단은 그 가운데 공인한 갈래를 「진리」의 신성력이라 부르며, 옛 기도문인 고대 성언은 이단 시비를 부릅니다.', notes: [{ chapterNum: 2, text: '알테리온의 빛의 마탑은 옛 이름이 포스의 탑이었으나, 교단의 압력으로 공식 이름이 「진리의 탑」으로 바뀌었습니다.' }] },
  { id: 'earth', name: '땅', source: '출처 미상', angle: 257.1, desc: '어느 신의 권능에서 비롯되었는지 밝혀지지 않은 계통. 하위 속성은 강화, 형성, 감지입니다.', notes: [{ chapterNum: 1, text: '철갑기사단장 드미트리는 땅 마법으로 몸을 강화해 절대 방어를 이룹니다.' }, { chapterNum: 2, text: '산골 광산촌 출신 필리파는 가르쳐 줄 사람 없이 혼자 땅 마법을 깨쳤습니다. 땅의 마탑은 메르카토르 콘페라템에 있다고 전해집니다.' }] },
  { id: 'void', name: '공허', source: '출처 미상', angle: 308.5, desc: '어느 신의 권능에서 비롯되었는지 밝혀지지 않은 계통. 하위 속성은 소멸, 왜곡, 흡수입니다. 가장 위험해 시전자가 스스로 삼켜지는 사고가 잦아 꺼려집니다.', notes: [{ chapterNum: 1, text: '드레드 리치 말라카이와 재앙급 존재 즈메이가 다룹니다.' }] },
];

/** 일곱 계통 어디에도 속하지 않는 마법 (마스터프롬프트: 독·그림자·사령술 등 / 인물 능력: 바람·저주) */
/** 미분류 마법 (정본: 독·그림자·바람·주술. 사령술은 혈마법과 같은 금기 마법이라 여기에 넣지 않는다) */
export const MAGIC_UNCLASSIFIED = ['독', '그림자', '바람', '주술'];


/* =========================================================
   모험가 길드: 등급 사다리와 퀘스트 위험 단계
   ========================================================= */
export const ADVENTURER_GUILD_INTRO =
  '모험가 길드는 대륙 곳곳에서 들어오는 의뢰를 모아 모험가에게 맡기는 조직입니다. 길드는 모험가를 7등급(신입)부터 1등급(전략 병기급)까지 일곱 등급으로 나누며 숫자가 작을수록 강합니다. 의뢰는 위험도에 따라 다섯 단계로 나뉩니다. 모험가는 자기 등급에 맞는 단계의 의뢰만 받을 수 있으며, 높은 단계일수록 길드가 직접 사람을 골라 소집합니다.';

/** 장마다 모험가가 길드에 이름을 올리는 곳 (그 장을 펼쳤을 때만 보인다) */
export const GUILD_BRANCHES: { chapterNum: number; label: string; name: string; note?: string }[] = [
  { chapterNum: 1, label: '등록하는 곳', name: '노보세베르니', note: '등 북부 국경 도시' },
  { chapterNum: 2, label: '등록하는 곳', name: '루멘타르 지부', note: '(알테리온 공국)' },
];

export const ADVENTURER_RANKS = [
  { rank: '1등급', badge: '오리할콘 성좌패', title: '전략 병기급', desc: '한 시대에 최대 다섯 명만 오를 수 있습니다. 홀로 한 나라의 전선을 뒤집거나 재앙급 마수를 토벌하는 초인입니다.' },
  { rank: '2등급', badge: '순금 명패', title: '재해 대응급', desc: '전설급 의뢰를 맡으며, 왕실이나 대공국에서 귀빈 대우를 받는 최상위 모험가입니다.' },
  { rank: '3등급', badge: '백금 명패', title: '상급 정예', desc: '소규모 길드를 세우거나 변경 전선의 독립 지휘관으로 활동할 수 있는 베테랑입니다.' },
  { rank: '4등급', badge: '은 명패', title: '숙련 해결사', desc: '괴담급 의뢰에 홀로 투입될 수 있습니다. 숙련된 마법 검사와 레인저가 모인 길드의 중추입니다.' },
  { rank: '5등급', badge: '백동 명패', title: '정규 모험가', desc: '파티를 이루어 국경 호위와 마수 토벌을 해내는, 실력이 검증된 모험가입니다.' },
  { rank: '6등급', badge: '청동 명패', title: '견습 모험가', desc: '수습 기간을 마치고 도시 외곽의 소문급 의뢰를 받기 시작하는 단계입니다.' },
  { rank: '7등급', badge: '철 명패', title: '신입 등록자', desc: '길드 심사를 막 통과해 기초 의뢰부터 맡는 초심자입니다.' },
];

/** 퀘스트 위험 단계: level 은 위험도 눈금(1~5), minRank 는 그 단계를 맡을 수 있는 등급 */
export const QUEST_STAGES = [
  {
    stage: '1단계',
    level: 1,
    name: '이야기',
    latin: 'Fabula',
    danger: '낮음',
    minRank: '7등급부터 누구나',
    desc: '술집에서 오가는 소소한 분실물 찾기나 안전한 가도 호위 같은 의뢰입니다.',
  },
  {
    stage: '2단계',
    level: 2,
    name: '소문',
    latin: 'Rumor',
    danger: '보통',
    minRank: '6등급 이상',
    desc: '변경 마을의 실종 사건이나 작은 마수 무리가 나타났다는 소식을 조사하는 의뢰입니다.',
  },
  {
    stage: '3단계',
    level: 3,
    name: '괴담',
    latin: 'Miraculum',
    danger: '높음',
    minRank: '4등급 이상 권장',
    desc: '실종이 잇따르는 폐광이나 이름난 괴물처럼, 소문을 넘어 목숨이 걸리기 시작하는 일을 조사하고 처리하는 의뢰입니다.',
  },
  {
    stage: '4단계',
    level: 4,
    name: '전설',
    latin: 'Legenda',
    danger: '극위험',
    minRank: '2등급 이상 소집',
    desc: '고대 유적과 지하 깊은 곳을 탐색하는 의뢰입니다. 식량·횃불·마력의 소모, 무너지는 갱도와 퇴로를 끝까지 따져야 살아 돌아옵니다.',
  },
  {
    stage: '5단계',
    level: 5,
    name: '재앙',
    latin: 'Calamitas',
    danger: '측정 불가',
    minRank: '1등급 소집',
    desc: '침식체 같은 재앙급 존재나 드레드 군단의 대군처럼 나라 하나의 존망이 걸린 사태입니다.',
  },
];

/* =========================================================
   1등급 모험가 명부 (한 시대에 최대 다섯 명)
   ========================================================= */
export const FIRST_RANK_ROSTER: {
  current: { epithet: string; name: string; note?: string }[];
  former: { epithet: string; name: string; note: string }[];
} = {
  current: [
    { epithet: '용살자', name: '크산텐' },
    { epithet: '만능자', name: '프리뭄', note: '가장 강함' },
    { epithet: '조율자', name: '폴리아', note: '물의 정령' },
    { epithet: '기적자', name: '세리스', note: '교단과 가까운 수녀' },
    { epithet: '도살자', name: '칸 엘라 자', note: '엘데의 엘프 궁수' },
  ],
  former: [
    { epithet: '개척자', name: '알랭', note: '실종' },
    { epithet: '지도자', name: '로베르트', note: '현 길드장 · 2등급' },
  ],
};

/**
 * 본문 속 말에 마우스를 올렸을 때 뜨는 풀이.
 * 백과 용어에 더해, 나라 문서(도감)에 모아 둔 나라 이름 · 명소 · 문화 · 인물도 같은 풀이창으로 보여 준다.
 * 백과 목록에는 나오지 않는다 (나라 정보는 나라 문서 한 곳에만 둔다).
 */
const NATION_SUFFIX = / (왕국|제국|공국|술탄국|기사단국|수인 연합|콘페라템)$/;
/** 풀이창에 쓰는 말 (백과 용어는 첫소리 분류가 있고, 나라 문서에서 온 말은 없다) */
export type HoverTerm = Omit<GlossaryTerm, 'initial'> & { /** 나라 문서에서 온 말이면 그 나라 id */ nationId?: string };
export const HOVER_TERMS: HoverTerm[] = (() => {
  const out: HoverTerm[] = [...GLOSSARY_TERMS];
  const seen = new Set(out.map((t) => t.term));
  const add = (term: string, category: string, chapterNum: number, definition: string, nationId: string) => {
    if (!term || seen.has(term)) return;
    seen.add(term);
    out.push({ term, category, chapterNum, definition, nationId });
  };
  for (const n of MAP_NATIONS) {
    const short = n.name.replace(NATION_SUFFIX, '');
    add(n.name, '나라', n.chapterNum, n.oneLine, n.id);
    if (n.mapLabel) add(n.mapLabel, '나라', n.chapterNum, n.oneLine, n.id);
    if (short !== n.name) add(short, '나라', n.chapterNum, n.oneLine, n.id);
    for (const e of [...n.landmarks, ...(n.customs ?? []), ...(n.figures ?? [])]) {
      add(e.name, n.name, n.chapterNum, e.desc, n.id);
    }
  }
  return out;
})();
