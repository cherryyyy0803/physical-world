import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../apps/ai-service/src/app.ts';
import { buildSystemPrompt, mockReply } from '../apps/ai-service/src/ai/prompt.ts';
import { CHARACTER_LIST, type ChatRequest } from '../packages/contracts/src/index.ts';
import { isAvailable } from '../packages/physics-core/src/index.ts';
import { getCharacterTheme } from '../apps/web/src/theme.ts';

process.env.LOG_LEVEL = 'silent';
const app = await buildApp();
try {
  const response = await app.inject({ method: 'GET', url: '/api/bootstrap' });
  assert.equal(response.statusCode, 200);
  const boot = response.json();
  assert.deepEqual(boot.subjects.map((s: { name: string }) => s.name), ['电学', '力学', '声学', '光学', '热学']);
  assert.equal(Object.keys(boot.characters).length, 10);
  assert.equal(boot.experiments.length, 15);
  for (const subject of boot.subjects) {
    const experiments = boot.experiments.filter((exp: { subject: string }) => exp.subject === subject.id);
    assert.equal(experiments.length, 3, subject.name);
    assert.equal(subject.concepts.length, 4, subject.name);
    assert.ok(CHARACTER_LIST.some((c) => c.experiments.some((id) => experiments.some((exp: { id: string }) => exp.id === id))));
  }
  for (const exp of boot.experiments) {
    assert.ok(boot.characters[exp.characterId], exp.name);
    assert.equal(boot.defaultCharacter[exp.id], exp.characterId);
    assert.equal(exp.available, isAvailable(exp.id), `${exp.name} must not promise an unimplemented simulation`);
  }
  assert.equal(boot.experimentMap.spring.available, false, 'Spring work is paused');
  for (const c of CHARACTER_LIST) {
    assert.ok(c.experiments.every((id) => boot.experimentMap[id]));
    const theme = getCharacterTheme(c.id);
    assert.ok(existsSync(fileURLToPath(new URL(`../apps/web/public${theme.portrait}`, import.meta.url))), c.name);
    const request: ChatRequest = { characterId: c.id, feature: 'chat', level: 'normal', messages: [{ role: 'user', content: '你主要研究什么？' }] };
    const prompt = buildSystemPrompt(request);
    assert.ok(prompt.includes(c.boundaryNote) && prompt.includes(c.expertise));
    assert.ok(!prompt.includes('undefined'));
    assert.ok(!prompt.includes('【这个实验能做与不能做】'), 'Casual chat must not claim a current projectile experiment');
    assert.ok(mockReply(request).includes(c.expertise));
    request.messages = [{ role: 'user', content: '你的时代还不认识什么？' }];
    assert.ok(mockReply(request).includes(c.boundaryNote));
  }
  const unknown = await app.inject({ method: 'POST', url: '/api/chat', payload: { characterId: 'unknown', messages: [] } });
  assert.equal(unknown.statusCode, 404);
  console.log('PASS five subjects, 20 concepts, 15 catalog entries, 10 scientist profiles/assets, historical boundaries and scoped prompts');
} finally { await app.close(); }
