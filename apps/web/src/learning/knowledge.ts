import type { ProjectileParams } from '@pw/physics-core';

export interface KnowledgeCard {
  id: string;
  title: string;
  eyebrow: string;
  explanation: string;
  formula: string;
  misconception: string;
  experiment: string;
  presets: [ProjectileParams, ProjectileParams];
  question: string;
  options: string[];
  answer: number;
  feedback: string;
}

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'decompose', title: '一次平抛，两种运动', eyebrow: '01 / 运动分解',
    explanation: '水平抛出后，物体一边匀速向前，一边从竖直初速度为零开始下落。两种运动共享同一个时间。',
    formula: 'x = v₀t　 y = h − ½gt²',
    misconception: '物体不会先水平飞一段、再突然下落；从离开飞机的那一刻起，它就在下落。',
    experiment: '保持高度和重力不变，将初速度从10改到20，比较相同下落过程的水平距离。',
    presets: [{ v0: 10, h: 20, g: 9.8 }, { v0: 20, h: 20, g: 9.8 }],
    question: '刚离开飞机时，物资箱的竖直速度是多少？', options: ['0 m/s', '等于飞机的水平速度', '等于重力加速度'], answer: 0,
    feedback: '平抛的竖直初速度为零，但竖直加速度始终向下。速度为零不代表没有加速度。',
  },
  {
    id: 'range', title: '飞得快，就飞得远吗？', eyebrow: '02 / 初速度与射程',
    explanation: '高度与重力相同时，滞空时间相同。水平速度加倍，每一秒向前走的距离加倍，最后的射程也加倍。',
    formula: 'L = v₀√(2h/g)',
    misconception: '“速度越大，滞空越久”不适用于这里的水平初速度。',
    experiment: '固定h=20m、g=9.8m/s²，分别用10和20m/s完成两次投放。',
    presets: [{ v0: 10, h: 20, g: 9.8 }, { v0: 20, h: 20, g: 9.8 }],
    question: '高度与重力不变，初速度变为3倍，射程变为多少？', options: ['√3倍', '3倍', '9倍'], answer: 1,
    feedback: '落地时间不变，L=v₀T，所以射程与水平初速度成正比。',
  },
  {
    id: 'time', title: '谁决定什么时候落地？', eyebrow: '03 / 落地时间',
    explanation: '地面在y=0。把它代入竖直运动方程，就能得到落地时间；式子里只有高度和重力。',
    formula: 'T = √(2h/g)',
    misconception: '水平速度再大，也不能抵消向下的重力；这里忽略空气阻力和升力。',
    experiment: '同样从20m投放，把初速度从5改到30，观察两次落地时间。',
    presets: [{ v0: 5, h: 20, g: 9.8 }, { v0: 30, h: 20, g: 9.8 }],
    question: '只改变水平初速度，落地时间会怎样？', options: ['增大', '减小', '保持不变'], answer: 2,
    feedback: '竖直方向独立做自由落体，T只由h与g决定。',
  },
  {
    id: 'height', title: '高度翻倍，时间也翻倍？', eyebrow: '04 / 平方根关系',
    explanation: '高度越高，落地时间越长，但它们不是正比关系。高度变成4倍，时间才变成2倍。',
    formula: 'T ∝ √h　（g不变）',
    misconception: '不能把高度的倍数直接当作时间的倍数。',
    experiment: '保持v₀=10、g=9.8，将高度从5m变为20m，记录两次落地时间。',
    presets: [{ v0: 10, h: 5, g: 9.8 }, { v0: 10, h: 20, g: 9.8 }],
    question: 'g不变，高度变为9倍，时间变为多少？', options: ['3倍', '9倍', '81倍'], answer: 0,
    feedback: '√9=3，所以落地时间变成3倍。',
  },
  {
    id: 'gravity', title: '月球上的慢落与远投', eyebrow: '05 / 改变重力',
    explanation: '相同高度与水平速度下，重力越小，下落越慢，物体有更长时间向前运动。地球与月球的对比要保持其他量不变。',
    formula: 'T ∝ 1/√g　 L ∝ 1/√g',
    misconception: '改变重力后，同时改变高度或速度，就不能把全部差异归因于重力。',
    experiment: '固定v₀=10、h=20，对比地球9.8与月球1.6m/s²。',
    presets: [{ v0: 10, h: 20, g: 9.8 }, { v0: 10, h: 20, g: 1.6 }],
    question: '其他量不变，g减为原来的1/4，射程变为多少？', options: ['1/4', '2倍', '4倍'], answer: 1,
    feedback: 'T与1/√g成正比，时间变2倍；水平速度不变，射程也变2倍。',
  },
  {
    id: 'velocity', title: '落地时，速度指向哪里？', eyebrow: '06 / 速度合成',
    explanation: '水平速度保持不变，向下的竖直速度不断增大。合速度沿轨迹切线，落地时斜向下。',
    formula: 'vₓ = v₀　 vᵧ = −gt　 |v| = √(v₀² + g²t²)',
    misconception: '“速度方向向下”不代表水平速度消失，落地前仍在向前运动。',
    experiment: '保持v₀=10、g=9.8，对比5m和40m投放的落地夹角。',
    presets: [{ v0: 10, h: 5, g: 9.8 }, { v0: 10, h: 40, g: 9.8 }],
    question: '飞行过程中，哪一个速度分量保持不变？', options: ['竖直速度', '合速度大小', '水平速度'], answer: 2,
    feedback: '忽略空气阻力，水平方向没有加速度；竖直速度向下增大。',
  },
];
