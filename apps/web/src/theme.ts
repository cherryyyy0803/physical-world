import type { CharacterId, SubjectId } from '@pw/contracts';
import { CHARACTERS } from '@pw/contracts';

export interface CharacterTheme {
  portrait: string;
  accent: string;
  hover: string;
  soft: string;
  border: string;
  ink: string;
  domainShort: string;
  /** 首页悬停名言（胡克与托马斯·杨采用更具哲理与探索感的历史原话） */
  hoverQuote: string;
  /** 1v1 轻松聊天页状态与日常开场 */
  mood: string;
  greeting: string;
  starters: string[];
}

export const CHARACTER_THEMES: Record<CharacterId, CharacterTheme> = {
  galileo: {
    portrait: '/assets/galileo.png',
    accent: '#F2785C',
    hover: '#E06246',
    soft: '#FFF5F2',
    border: '#F8C9BD',
    ink: '#C94B30',
    domainShort: '落体 · 抛体 · 惯性与运动',
    hoverQuote: '自然之书是用数学语言写成的。',
    mood: '刚收起望远镜，随便聊聊',
    greeting:
      '嗨！别整天闷头写题啦，我刚从阳台收起望远镜。今天过得怎么样？想吐槽、闲聊或者问点稀奇古怪的都行～',
    starters: ['今天好累啊，求安慰', '你平时不搞科研都在干嘛？', '穿越到现代你最想玩什么？'],
  },
  hooke: {
    portrait: '/assets/hooke.png',
    accent: '#1FA885',
    hover: '#189172',
    soft: '#EFFBF6',
    border: '#B5E6D4',
    ink: '#14755C',
    domainShort: '弹性 · 形变与恢复力',
    hoverQuote: '伸长为多少，力就为多少。',
    mood: '正在工作台摆弄小零件',
    greeting:
      '哟，来啦？我刚修好一只怀表的游丝。不用拘束，喝杯咖啡随便聊——生活里的奇思妙想、手工小玩意或者今天遇到的怪事都可以跟我说！',
    starters: ['今天好累啊，求安慰', '你最得意的小发明是什么？', '伦敦的咖啡馆好玩吗？'],
  },
  young: {
    portrait: '/assets/young.png',
    accent: '#4663D9',
    hover: '#3550C4',
    soft: '#F1F4FE',
    border: '#C5D0F9',
    ink: '#2E46A8',
    domainShort: '光的干涉与波动说',
    hoverQuote: '从明暗条纹出发，思考两束光怎样叠加。',
    mood: '刚泡好红茶，听听音乐',
    greeting:
      '你好呀，正好刚泡好一壶红茶。不用聊多严肃的课题，聊聊音乐、语言、今天的心情，或者任何让你好奇的小事，我都很乐意陪你慢慢说。',
    starters: ['今天好累啊，求安慰', '听说你还会破译古埃及文字？', '平时怎么平衡这么多兴趣？'],
  },
  newton: scientistTheme('newton', '#8270B0', '#F5F1FA', '#DCD1ED', '力与运动 · 经典力学', '正在整理运动的笔记', '你好，我是牛顿。你想从一个生活现象聊起，还是先梳理力与运动的关系？'),
  faraday: scientistTheme('faraday', '#BF8A21', '#FFF8E8', '#ECDCAC', '电与磁 · 电磁感应', '正在观察线圈和磁铁', '你好，我是法拉第。让我们从身边的电和磁出发，说说你最想弄明白的现象。'),
  ohm: scientistTheme('ohm', '#B47D29', '#FFF8ED', '#EED8B3', '电路 · 电压与电流', '正在记录电路读数', '你好，我是欧姆。灯泡为什么有时亮、有时暗？我们可以先从电路的连接与测量聊起。'),
  rayleigh: scientistTheme('rayleigh', '#38838C', '#EFF8F9', '#BADCE0', '声音 · 振动与波', '正在研究振动的规律', '你好，我是瑞利。你想聊音调、共振，还是声波怎样传播？'),
  huygens: scientistTheme('huygens', '#5A77A9', '#F0F5FC', '#C9D8EE', '光路 · 光的波动说', '正在画一幅光路图', '你好，我是惠更斯。光的方向与传播方式都值得琢磨，我们从反射或折射聊起吧。'),
  joule: scientistTheme('joule', '#BB6949', '#FFF4EE', '#EDD1C3', '热与功 · 能量转化', '正在核对测量记录', '你好，我是焦耳。温度、热量和能量并不是同一回事。找一个日常现象，我们一起分清它们。'),
  carnot: scientistTheme('carnot', '#A9664D', '#FCF3EE', '#E9CDBF', '热机 · 循环与效率', '正在思考热机的极限', '你好，我是卡诺。热机为什么需要热源和冷源？我们可以从一台蒸汽机的能量去向聊起。'),
};

function scientistTheme(id: CharacterId, accent: string, soft: string, border: string, domainShort: string, mood: string, greeting: string): CharacterTheme {
  return { portrait: `/assets/${id}.png`, accent, hover: accent, soft, border, ink: accent, domainShort, hoverQuote: CHARACTERS[id].quote, mood, greeting, starters: ['你主要研究什么？', '给我一个生活中的例子', '你的时代还不认识什么？'] };
}

export interface SubjectTheme {
  color: string;
  bg: string;
}

export const SUBJECT_THEMES: Record<SubjectId, SubjectTheme> = {
  mechanics: { color: '#F2785C', bg: '#FFF2EE' },
  optics: { color: '#4663D9', bg: '#EEF1FD' },
  electromagnetism: { color: '#B88624', bg: '#FFF6E6' },
  acoustics: { color: '#38838C', bg: '#EFF8F9' },
  thermodynamics: { color: '#BB6949', bg: '#FFF2EA' },
};

export function getCharacterTheme(id: CharacterId): CharacterTheme {
  return CHARACTER_THEMES[id] ?? CHARACTER_THEMES.galileo;
}

export function getSubjectTheme(id: SubjectId): SubjectTheme {
  return SUBJECT_THEMES[id] ?? SUBJECT_THEMES.mechanics;
}
