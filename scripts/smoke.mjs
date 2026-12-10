import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const args = process.argv.slice(2);
const base = (args.find((arg) => !arg.startsWith('--')) ?? 'http://127.0.0.1:8787').replace(/\/$/, '');
let checks = 0;
function pass(name) {
  checks += 1;
  console.log(`PASS ${name}`);
}
async function json(path, body) {
  const response = await fetch(`${base}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, 200, `${path}: ${response.status}`);
  return response.json();
}

try {
  const health = await json('/api/health');
  assert.equal(health.ok, true);
  pass(`健康检查；模型模式=${health.llmEnabled ? '真实接口（尚需聊天验证）' : '演示话术'}`);

  const boot = await json('/api/bootstrap');
  assert.equal(Object.keys(boot.characters).length, 10);
  assert.equal(boot.subjects.length, 5);
  assert.ok(boot.experimentMap.projectile);
  pass('五个知识模块和十位科学家');

  const tasks = await json('/api/tasks/projectile');
  assert.equal(tasks.length, 3);
  assert.ok(tasks.every((task) => task.question.options.length > 1));
  assert.ok(tasks.every((task) => !('answer' in task) && !('correctIndex' in task.question)));
  pass('三项平抛任务');

  const wrong = await json('/api/judge', { taskId: 'proj-v0-time', optionIndex: 0 });
  assert.equal(wrong.correct, false);
  const correct = await json('/api/judge', { taskId: 'proj-v0-time', optionIndex: 2 });
  assert.equal(correct.correct, true);
  assert.ok(correct.summary);
  pass('选择题答错不通过、答对返回知识总结');

  const snapshot = {
    experimentId: 'projectile', params: { v0: 10, h: 20, g: 9.8 },
    runState: 'idle', t: 0, recentOps: [],
    result: { flightTime: Math.sqrt(40 / 9.8), range: 10 * Math.sqrt(40 / 9.8), landed: false, metrics: {} },
  };
  const commandBody = {
    experimentId: 'projectile', text: '把初速度调到15', snapshot, requestId: randomUUID(),
  };
  const command = await json('/api/command', commandBody);
  assert.equal(command.ok, true);
  assert.ok(command.ops.some((op) => op.type === 'setParam' && op.key === 'v0' && op.value === 15));
  assert.deepEqual(await json('/api/command', commandBody), command);
  pass('自然语言调参和重复请求返回一致结果');

  const rejected = await json('/api/command', { ...commandBody, text: '把初速度调到999', requestId: randomUUID() });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.ops.length, 0);
  pass('拒绝越界调参');

  const confirm = await json('/api/command', {
    ...commandBody, snapshot: { ...snapshot, runState: 'running' }, requestId: randomUUID(),
  });
  assert.ok(confirm.needConfirm);
  assert.equal(confirm.ok, false);
  pass('运行中修改参数需要确认');

  const challenge = await json('/api/challenge/generate', { doneChallengeIds: [] });
  assert.equal(challenge.target.key, 'range');
  assert.ok(challenge.editable.includes('v0'));
  const target = (challenge.target.min + challenge.target.max) / 2;
  const velocity = target / Math.sqrt(2 * challenge.fixed.h / challenge.fixed.g);
  const solvedParams = { ...challenge.fixed, v0: velocity };
  const verified = await json('/api/challenge/verify', { challenge, params: solvedParams });
  assert.equal(verified.pass, true);
  const failed = await json('/api/challenge/verify', { challenge, params: { ...solvedParams, v0: 1 } });
  assert.equal(failed.pass, false);
  pass('挑战生成、命中通过、未命中失败');

  if (!health.llmEnabled || args.includes('--chat')) {
    const response = await fetch(`${base}/api/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId: 'galileo', level: 'normal', feature: 'chat', messages: [{ role: 'user', content: '你好' }] }),
      signal: AbortSignal.timeout(60_000),
    });
    assert.equal(response.status, 200);
    assert.ok(response.headers.get('content-type')?.includes('text/event-stream'));
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let deltas = 0;
    let finished = false;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split('\n\n');
      buffer = frames.pop() ?? '';
      for (const frame of frames) {
        for (const line of frame.split('\n')) {
          if (!line.startsWith('data:')) continue;
          const event = JSON.parse(line.slice(5).trim());
          assert.notEqual(event.type, 'error', event.message);
          if (event.type === 'delta') deltas += 1;
          if (event.type === 'done') { assert.ok(event.full.length > 0); finished = true; }
        }
      }
    }
    assert.ok(deltas > 0 && finished);
    pass(`SSE 聊天收到增量及结束事件（${health.llmEnabled ? '真实模型' : '演示模式'}）`);
  } else {
    console.log('SKIP 真实模型聊天；需要验证时显式加 --chat（会调用模型接口）。');
  }

  if (args.includes('--web')) {
    const response = await fetch(`${base}/`, { signal: AbortSignal.timeout(15_000) });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /id="root"/);
    pass('网页入口');
  }
  console.log(`通过 ${checks} 项接口检查：${base}`);
} catch (error) {
  console.error('FAIL', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
