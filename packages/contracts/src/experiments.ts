import type { CharacterId, ExperimentId } from './contract';
import { DEFAULT_CHARACTER_BY_EXPERIMENT } from './characters';

export type SubjectId = 'electromagnetism' | 'mechanics' | 'acoustics' | 'optics' | 'thermodynamics';

export interface Subject {
  id: SubjectId;
  name: string;
  icon: string;
  summary: string;
  question: string;
  learningGoal: string;
  concepts: Array<{ title: string; description: string }>;
}

export const SUBJECTS: Subject[] = [
  { id: 'electromagnetism', name: '电学', icon: '⚡', summary: '电流与电路 · 电与磁的联系', question: '是什么让灯泡亮起来？', learningGoal: '认识电压、电流、电阻的关系，探索电与磁如何相互联系。', concepts: [
    { title: '电压与电流', description: '电压使电荷定向移动形成电流；电流表示单位时间通过截面的电荷量。' },
    { title: '电阻与欧姆定律', description: '在温度等条件不变、符合欧姆定律时，I = U/R。电阻表征导体对电流的阻碍。' },
    { title: '串联与并联', description: '串联各处电流相同；并联各支路两端电压相同。先认清连接方式，再比较数值。' },
    { title: '电磁感应', description: '穿过回路的磁通量变化会产生感应电动势；形成闭合回路时可以产生感应电流。' },
  ] },
  { id: 'mechanics', name: '力学', icon: '🎯', summary: '力与运动 · 抛体与振动', question: '物体为什么这样运动？', learningGoal: '从位置、速度和力出发，通过控制变量发现运动规律。', concepts: [
    { title: '运动的描述', description: '选定参考系，用位置、速度和加速度描述运动；速度变化包括大小或方向变化。' },
    { title: '运动的分解', description: '平抛运动可分解为水平匀速运动和竖直自由落体，两者共享同一个时间。' },
    { title: '力与加速度', description: '在惯性参考系、质量不变的条件下，合外力满足 F = ma，力决定加速度。' },
    { title: '弹性与振动', description: '在线性弹性范围内，弹簧的恢复力与偏离平衡位置的位移方向相反，大小成正比。' },
  ] },
  { id: 'acoustics', name: '声学', icon: '〰', summary: '振动与声波 · 音调与共振', question: '我们听见的声音从哪里来？', learningGoal: '连接振动与声波，区分频率、振幅和传播速度。', concepts: [
    { title: '振动与传播', description: '声音来自振动，需要介质传播；通常情况下，真空不能传播声音。' },
    { title: '音调与响度', description: '音调主要与频率有关；响度还受振幅、距离和听觉感受等因素影响。' },
    { title: '波长与频率', description: '周期波满足 v = fλ。同一介质、相同条件下声速近似不变，频率越高，波长越短。' },
    { title: '共振与频移', description: '驱动频率接近固有频率时可能发生明显共振；声源与观察者的相对运动会影响接收频率。' },
  ] },
  { id: 'optics', name: '光学', icon: '☀', summary: '反射与折射 · 成像与干涉', question: '光怎样改变我们看到的世界？', learningGoal: '从光路走向波动，区分几何光学与干涉现象的解释范围。', concepts: [
    { title: '光的反射', description: '反射角等于入射角，角度都从法线量起；入射光线、反射光线和法线共面。' },
    { title: '光的折射', description: '光斜射进入另一种介质时，方向一般会改变；折射规律与两种介质的折射率有关。' },
    { title: '透镜成像', description: '凸透镜的成像性质与物距和焦距有关；改变物距，可以观察像的位置、大小和虚实。' },
    { title: '波动与干涉', description: '满足相干条件的光波叠加可形成稳定明暗条纹；双缝干涉是研究光波动性的经典途径。' },
  ] },
  { id: 'thermodynamics', name: '热学', icon: '♨', summary: '温度与内能 · 热传递与做功', question: '热量可以怎样传递和转化？', learningGoal: '区分温度、热量和内能，理解能量转移与热机的限制。', concepts: [
    { title: '温度与内能', description: '温度反映冷热程度；内能与微观粒子的运动和相互作用有关，两者不能直接等同。' },
    { title: '热量与传递', description: '热量是因温差而传递的能量。热传导、对流和热辐射是常见传热方式。' },
    { title: '比热容', description: '不发生物态变化、比热容近似不变时，Q = cmΔT；相同热量不一定带来相同温升。' },
    { title: '做功与热机', description: '做功和热传递都可改变内能；循环热机不能把从单一热源吸收的热量全部转化为功而无其他影响。' },
  ] },
];

export interface ExperimentMeta {
  id: ExperimentId;
  name: string;
  subject: SubjectId;
  summary: string;
  /** 未上线的实验显示「后续开放」，不允许进入空白页（PRD 5.2） */
  available: boolean;
  /** 该实验的默认人物（知识主题入口进入时自动使用） */
  characterId: CharacterId;
}

export const EXPERIMENTS: Record<ExperimentId, ExperimentMeta> = {
  projectile: {
    id: 'projectile',
    name: '平抛运动',
    subject: 'mechanics',
    summary: '把小球水平抛出，看它落在哪里、什么时候落地。',
    available: true,
    characterId: DEFAULT_CHARACTER_BY_EXPERIMENT.projectile,
  },
  spring: {
    id: 'spring',
    name: '弹簧振子',
    subject: 'mechanics',
    summary: '改变质量、劲度系数与振幅，研究周期和能量变化。',
    available: false,
    characterId: DEFAULT_CHARACTER_BY_EXPERIMENT.spring,
  },
  'double-slit': {
    id: 'double-slit',
    name: '双缝干涉',
    subject: 'optics',
    summary: '让光穿过两条细缝，看屏幕上出现明暗相间的条纹。',
    available: false,
    characterId: DEFAULT_CHARACTER_BY_EXPERIMENT['double-slit'],
  },
  'newton-motion': planned('newton-motion', '力与加速度', 'mechanics', '改变合外力和质量，比较物体的加速度。'),
  'ohm-law': planned('ohm-law', '欧姆定律', 'electromagnetism', '固定电阻，改变电压，记录电流的变化。'),
  'series-parallel': planned('series-parallel', '串并联电路', 'electromagnetism', '连接不同电路，比较各处电流与电压。'),
  induction: planned('induction', '电磁感应', 'electromagnetism', '改变磁铁与线圈的相对运动，观察感应电流。'),
  'sound-wave': planned('sound-wave', '声音的波形', 'acoustics', '改变频率与振幅，比较波形、音调与响度。'),
  resonance: planned('resonance', '共振与固有频率', 'acoustics', '扫描驱动频率，观察振动响应的变化。'),
  doppler: planned('doppler', '多普勒效应', 'acoustics', '改变声源运动，比较发射频率与接收频率。'),
  'reflection-refraction': planned('reflection-refraction', '反射与折射', 'optics', '调整入射角和介质，追踪光线的方向。'),
  lens: planned('lens', '凸透镜成像', 'optics', '移动物体，研究像的位置、大小与虚实。'),
  'heat-transfer': planned('heat-transfer', '热传递', 'thermodynamics', '比较不同材料和温差下的传热现象。'),
  'specific-heat': planned('specific-heat', '比热容与温升', 'thermodynamics', '控制质量与加热量，比较不同物质的温升。'),
  'heat-engine': planned('heat-engine', '热机与效率', 'thermodynamics', '观察吸热、放热与做功，认识热机效率的限制。'),
};

function planned(id: ExperimentId, name: string, subject: SubjectId, summary: string): ExperimentMeta {
  return { id, name, subject, summary, available: false, characterId: DEFAULT_CHARACTER_BY_EXPERIMENT[id] };
}

export const EXPERIMENT_LIST: ExperimentMeta[] = Object.values(EXPERIMENTS);

export function experimentsOfSubject(subject: SubjectId): ExperimentMeta[] {
  return EXPERIMENT_LIST.filter((e) => e.subject === subject);
}
