import { useCallback, useEffect, useState } from 'react';
import type { CharacterId, ExperimentId } from '@pw/contracts';
import { getBootstrap, type Bootstrap } from './api';
import Home from './pages/Home';
import Lab from './pages/Lab';
import ChatOnly from './pages/ChatOnly';
import Discuss from './pages/Discuss';
import { isIdList, useLocalRecord } from './learning/progress';
import { PROJECTILE_TASKS } from '@pw/contracts';

export type View =
  | { kind: 'home' }
  | { kind: 'lab'; experimentId: ExperimentId; characterId: CharacterId }
  | { kind: 'chat'; characterId: CharacterId }
  | { kind: 'discuss' };

export default function App() {
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: 'home' });
  // 只缓存后端判题通过的任务；这是此浏览器的学习记录，不是账号云同步。
  const [storedTaskIds, setDoneTaskIds, progressSaved] = useLocalRecord<string[]>('pw:tasks:v1', [], isIdList);
  const doneTaskIds = storedTaskIds.filter((id) => PROJECTILE_TASKS.some((task) => task.id === id));

  useEffect(() => {
    getBootstrap()
      .then(setBoot)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const markDone = useCallback((taskId: string) => {
    setDoneTaskIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
  }, []);

  if (error) {
    return (
      <div className="boot-state">
        <h1>连不上后端</h1>
        <p>{error}</p>
        <p className="muted">暂时无法连接服务，请稍后刷新重试。</p>
      </div>
    );
  }

  if (!boot) {
    return (
      <div className="boot-state">
        <div className="spinner" />
        <p className="muted">正在准备实验室…</p>
      </div>
    );
  }

  if (view.kind === 'lab') {
    return (
      <Lab
        boot={boot}
        experimentId={view.experimentId}
        characterId={view.characterId}
        doneTaskIds={doneTaskIds}
        onMarkDone={markDone}
        progressSaved={progressSaved}
        onBack={() => setView({ kind: 'home' })}
      />
    );
  }

  if (view.kind === 'chat') {
    return (
      <ChatOnly
        boot={boot}
        characterId={view.characterId}
        doneTaskIds={doneTaskIds}
        onSwitchCharacter={(characterId) => setView({ kind: 'chat', characterId })}
        onBack={() => setView({ kind: 'home' })}
      />
    );
  }

  if (view.kind === 'discuss') {
    return (
      <Discuss
        boot={boot}
        doneTaskIds={doneTaskIds}
        onBack={() => setView({ kind: 'home' })}
      />
    );
  }

  return (
    <Home
      boot={boot}
      doneTaskIds={doneTaskIds}
      onEnterLab={(experimentId, characterId) =>
        setView({ kind: 'lab', experimentId, characterId })
      }
      onEnterChat={(characterId) => setView({ kind: 'chat', characterId })}
      onEnterDiscuss={() => setView({ kind: 'discuss' })}
    />
  );
}
