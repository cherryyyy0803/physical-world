import { useState } from 'react';
import { computeProjectileResult, trajectory, type ProjectileParams } from '@pw/physics-core';
import type { RunState } from '@pw/contracts';
import { KNOWLEDGE_CARDS } from '../learning/knowledge';
import { compareRuns, isSavedRuns, type SavedRun } from '../learning/comparison';
import { useLocalRecord } from '../learning/progress';

interface Props {
  params: ProjectileParams;
  runState: RunState;
  challengeActive: boolean;
  onPrepare: (params: ProjectileParams) => void;
}

export default function LearningNotebook({ params, runState, challengeActive, onPrepare }: Props) {
  const [tab, setTab] = useState<'knowledge' | 'compare'>('knowledge');
  const [cardIndex, setCardIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [runs, setRuns, saved] = useLocalRecord<SavedRun[]>('pw:projectile:runs:v1', [], isSavedRuns);
  const [notice, setNotice] = useState('');
  const card = KNOWLEDGE_CARDS[cardIndex]!;
  const current = computeProjectileResult(params);

  const saveRun = () => {
    if (runState !== 'landed') return;
    const next = { params: { ...params }, capturedAt: new Date().toISOString() };
    setRuns((prev) => prev.length < 2 ? [...prev, next] : [prev[1]!, next]);
    setNotice(runs.length === 2 ? '已保留上一次记录为A，本次记录为B。' : `已保存实验${runs.length === 0 ? 'A' : 'B'}。`);
    setTab('compare');
  };

  return (
    <section className="learning-notebook" aria-label="学习手记">
      <div className="notebook-heading">
        <div><span className="notebook-eyebrow">EXPLORE / RECORD / UNDERSTAND</span><h2>把观察变成自己的发现</h2></div>
        <span className="notebook-scope">平抛运动 · 忽略空气阻力</span>
      </div>
      <div className="notebook-tabs" role="tablist" aria-label="学习手记内容">
        <button id="knowledge-tab" role="tab" aria-selected={tab === 'knowledge'} aria-controls="knowledge-content" onClick={() => setTab('knowledge')}>知识卡片 <span>06</span></button>
        <button id="comparison-tab" role="tab" aria-selected={tab === 'compare'} aria-controls="comparison-content" onClick={() => setTab('compare')}>实验对比 <span>{runs.length}/2</span></button>
      </div>

      {tab === 'knowledge' ? (
        <div id="knowledge-content" role="tabpanel" aria-labelledby="knowledge-tab" className="knowledge-layout">
          <nav className="knowledge-nav" aria-label="选择知识卡片">
            {KNOWLEDGE_CARDS.map((item, index) => (
              <button key={item.id} aria-current={index === cardIndex ? 'true' : undefined} onClick={() => { setCardIndex(index); setChoice(null); }}>
                <span>{String(index + 1).padStart(2, '0')}</span>{item.title}
              </button>
            ))}
          </nav>
          <article className="knowledge-body">
            <span className="notebook-eyebrow">{card.eyebrow}</span><h3>{card.title}</h3>
            <p>{card.explanation}</p>
            <div className="knowledge-formula">{card.formula}</div>
            <div className="knowledge-caution"><strong>容易混淆</strong><p>{card.misconception}</p></div>
            <div className="knowledge-try"><strong>用两次投放验证</strong><p>{card.experiment}</p>
              <div className="notebook-actions">
                {card.presets.map((preset, index) => <button key={index} className="pw-btn pw-btn-sm" disabled={runState === 'running' || challengeActive} onClick={() => { onPrepare(preset); setNotice(`已准备方案${index === 0 ? 'A' : 'B'}，回到上方点击“开始”，落地后保存记录。`); }}>准备方案{index === 0 ? 'A' : 'B'}</button>)}
                <button className="pw-text-btn" onClick={() => setTab('compare')}>查看对比记录 →</button>
              </div>
              {(runState === 'running' || challengeActive) && <small>先暂停投放或退出挑战，再切换实验方案。</small>}
            </div>
            <fieldset className="knowledge-check"><legend>想一想 · {card.question}</legend>
              {card.options.map((option, index) => <button type="button" key={option} className={`knowledge-option ${choice === index ? (choice === card.answer ? 'correct' : 'incorrect') : ''}`} aria-pressed={choice === index} onClick={() => setChoice(index)}>{String.fromCharCode(65 + index)}<span>{option}</span></button>)}
              {choice !== null && <p role="status" className="knowledge-feedback">{choice === card.answer ? '理解正确。' : '再想一想。'}{card.feedback}</p>}
              <small>随堂自测用于理解知识，不计入基础任务完成数。</small>
            </fieldset>
          </article>
        </div>
      ) : (
        <div id="comparison-content" role="tabpanel" aria-labelledby="comparison-tab" className="comparison-body">
          <div className="comparison-intro"><div><h3>两次实验，一起看</h3><p>完成一次投放后保存为A，再改变一个量、投放并保存为B。图表和数据均由同一个物理引擎计算。</p></div><button className="pw-btn pw-btn-sm notebook-save" onClick={saveRun} disabled={runState !== 'landed'}>{runs.length < 2 ? `保存为实验${runs.length === 0 ? 'A' : 'B'}` : '保存本次，保留最近两组'}</button></div>
          {runState !== 'landed' && <p className="notebook-note">当前结果为理论预测：T={current.flightTime.toFixed(2)}s，L={current.range.toFixed(2)}m。请先在上方运行至落地，再保存。</p>}
          {runs.length ? <>
            <ComparisonPlot runs={runs} />
            <div className="comparison-table-scroll"><table className="comparison-table"><caption>已完成投放的参数与结果</caption><thead><tr><th scope="col">记录</th><th scope="col">初速度 m/s</th><th scope="col">高度 m</th><th scope="col">g m/s²</th><th scope="col">落地时间 s</th><th scope="col">射程 m</th><th scope="col">落地夹角°</th></tr></thead><tbody>
              {runs.map((run, index) => {
                const result = computeProjectileResult(run.params);
                return <tr key={index}><th scope="row">实验{index === 0 ? 'A' : 'B'}</th><td>{run.params.v0}</td><td>{run.params.h}</td><td>{run.params.g}</td><td>{result.flightTime.toFixed(2)}</td><td>{result.range.toFixed(2)}</td><td>{result.metrics.landingAngle?.toFixed(1)}</td></tr>;
              })}
            </tbody></table></div>
            {runs.length === 2 && <div className="comparison-conclusion"><strong>从数据读出规律</strong><p>{compareRuns(runs[0]!.params, runs[1]!.params)}</p><small>落地夹角取速度与水平线的向下夹角；数据展示有四舍五入。</small></div>}
            <button className="pw-text-btn" onClick={() => { setRuns([]); setNotice('两组实验记录已清空，基础任务进度保留。'); }}>清空对比记录</button>
          </> : <div className="comparison-empty"><span>A ＋ B</span><h4>先留下第一次发现</h4><p>可以从“知识卡片”准备一组参数，也可以自由调整。完成一次投放后，保存按钮就会亮起。</p></div>}
        </div>
      )}
      <div className="notebook-footer"><span role="status">{notice || '提示：一次只改变一个量，更容易看清因果。'}</span><span>{saved ? '实验记录仅保存在此浏览器' : '浏览器存储不可用，刷新后记录会丢失'}</span></div>
    </section>
  );
}

function ComparisonPlot({ runs }: { runs: SavedRun[] }) {
  const width = 720, height = 260, left = 56, bottom = 224, top = 26, right = 684;
  const results = runs.map((run) => computeProjectileResult(run.params));
  const maxX = Math.max(10, ...results.map((result) => result.range)) * 1.12;
  const maxY = Math.max(5, ...runs.map((run) => run.params.h)) * 1.15;
  const x = (value: number) => left + value / maxX * (right - left);
  const y = (value: number) => bottom - value / maxY * (bottom - top);
  return <figure className="comparison-figure"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="comparison-plot-title comparison-plot-description"><title id="comparison-plot-title">实验A与B的平抛轨迹</title><desc id="comparison-plot-description">同一坐标系中，A为蓝色实线，B为橙色虚线。各点由物理引擎采样；横轴为水平距离，纵轴为离地高度。</desc>
    {[0, 1, 2, 3, 4].map((index) => <g key={index}><line x1={left} x2={right} y1={y(maxY * index / 4)} y2={y(maxY * index / 4)} stroke="#e9e7e1" /><text x={left - 8} y={y(maxY * index / 4) + 4} textAnchor="end">{(maxY * index / 4).toFixed(0)}</text><text x={x(maxX * index / 4)} y={bottom + 20} textAnchor="middle">{(maxX * index / 4).toFixed(0)}</text></g>)}
    <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="#abb5b2" /><text x={left} y={14}>离地高度 / m</text><text x={right} y={height - 4} textAnchor="end">水平距离 / m</text>
    {runs.map((run, index) => <g key={index}><polyline fill="none" stroke={index === 0 ? '#4663d9' : '#d56540'} strokeWidth="3" strokeDasharray={index === 0 ? undefined : '8 5'} points={trajectory(run.params, 80).map((point) => `${x(point.x)},${y(point.y)}`).join(' ')} /><circle cx={x(results[index]!.range)} cy={bottom} r="4" fill={index === 0 ? '#4663d9' : '#d56540'} /></g>)}
  </svg><figcaption><span className="plot-legend-a">━ 实验A</span>{runs.length > 1 && <span className="plot-legend-b">┄ 实验B</span>}<span>相同坐标尺度，展示完整理论轨迹</span></figcaption></figure>;
}
