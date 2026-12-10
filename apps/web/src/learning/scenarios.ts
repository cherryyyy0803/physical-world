export const CHALLENGE_STORIES: Record<string, { scene: string; level: string; story: string; hint: string }> = {
  'proj-hit-30m': { scene: '山谷救援', level: '入门', story: '救援队在前方30m处等候物资。让物资箱落进标记区，完成第一次精准空投。', hint: '先观察当前落点在目标前还是后，每次只调一点水平初速度。' },
  'proj-high-drop': { scene: '高台补给', level: '入门', story: '运输机升到45m，营地仍在20m外。高度变化后，需要重新安排投放速度。', hint: '高度增加意味着滞空时间更长，同一落点需要怎样的水平速度？' },
  'proj-moon': { scene: '月面运输', level: '进阶', story: '月面科研站在40m外等待样本。重力变小，箱子会在空中停留得更久。', hint: '先确定这里用的是月球重力，再思考它怎样改变滞空时间。' },
  'proj-hit-30m-high': { scene: '山顶救援', level: '进阶', story: '从45m高处投送急救包，落点必须仍在30m附近。你能复用之前的经验吗？', hint: '与20m高度的30m落点任务比较，先判断初速度应增大还是减小。' },
  'proj-hit-30m-moon': { scene: '月面接力', level: '进阶', story: '在月面将样本送到30m外的接驳点，避免越过接收区。', hint: '不要照搬地球上的初速度，较小的重力会使箱子飞得更远。' },
  'proj-hit-60m': { scene: '远程投送', level: '挑战', story: '补给点移到60m外，飞行高度保持20m。找到能覆盖这段距离的投放速度。', hint: '高度和重力不变时，可以用射程与水平速度的比例关系估计。' },
  'proj-range-40m-high': { scene: '峡谷补给', level: '进阶', story: '从40m高处把物资送到40m外的营地，在安全区完成着陆。', hint: '先试一个初速度，观察偏差方向，再缩小调整幅度。' },
  'proj-hit-20m-low': { scene: '低空快递', level: '挑战', story: '只从5m高处投放，却要前进20m。短暂的滞空时间考验你的速度选择。', hint: '高度较低，滞空时间较短；比较相同落点的高台任务。' },
};
