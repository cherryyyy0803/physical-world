import type { FastifyInstance } from 'fastify';
import type { ChallengeVerifyRequest } from '@pw/contracts';
import { verifyChallenge } from '@pw/physics-core';
import { nextChallenge, solvableChallenges } from '../content-private/challenges';

/**
 * 挑战：生成与判定分开。
 * 判定必须用物理引擎真算，不能靠前端上报的结果——不然改一下 devtools 就通关了。
 */
export default async function challengeRoutes(app: FastifyInstance) {
  app.get('/api/challenge/catalog', async () => solvableChallenges());
  app.post<{ Body: { doneChallengeIds?: string[]; currentChallengeId?: string } }>(
    '/api/challenge/generate',
    async (req) => nextChallenge(req.body?.doneChallengeIds ?? [], req.body?.currentChallengeId),
  );

  app.post<{ Body: ChallengeVerifyRequest }>('/api/challenge/verify', async (req, reply) => {
    const { challenge, params } = req.body ?? {};
    if (!challenge || !params) {
      return reply.code(400).send({ message: '缺少 challenge 或 params' });
    }
    // 目标和固定条件从服务端目录查找，不能使用客户端改写的题目规则。
    const canonical = solvableChallenges().find((item) => item.id === challenge.id);
    if (!canonical) return reply.code(404).send({ message: '未知挑战，请重新选择关卡' });
    if (!['v0', 'h', 'g'].every((key) => typeof params[key] === 'number' && Number.isFinite(params[key]))) {
      return reply.code(400).send({ message: '请提交完整有效的初速度、高度和重力参数' });
    }
    try { return verifyChallenge({ challenge: canonical, params }); }
    catch { return reply.code(400).send({ message: '实验参数超出允许范围' }); }
  });
}
