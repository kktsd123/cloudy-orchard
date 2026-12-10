import { useEffect, useRef, useState } from 'react';
import { CollectionModal } from './CollectionModal';
import { FruitIcon } from './FruitIcon';
import { GameCanvas } from './GameCanvas';
import { Icon, OrchardMark } from './Icons';
import { Modal } from './Modal';
import { ResultModal, type Outcome } from './ResultModal';
import { type Burst } from './game/board';
import { CHARACTERS } from './game/characters';
import { drawTier, LEVELS, type Level, type Mode } from './game/levels';
import { World, type Merge } from './game/physics';
import { buzz, setMuted, sound, unlockAudio } from './game/sound';

type Records = { endless: number; levels: number; highest: number; unlocked: number; muted: boolean };
const storageKey = 'cloudy-orchard-v1';
function loadRecords(): Records {
  const defaults = { endless: 0, levels: 0, highest: 0, unlocked: 0, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<Records>;
    const read = (value: number | undefined, max = Number.MAX_SAFE_INTEGER) =>
      typeof value === 'number' && Number.isSafeInteger(value) ? Math.min(max, Math.max(0, value)) : 0;
    return { endless: read(saved.endless), levels: read(saved.levels), highest: read(saved.highest, 10),
      unlocked: read(saved.unlocked, LEVELS.length - 1), muted: saved.muted === true };
  } catch { return defaults; }
}

type Run = {
  world: World; effects: Burst[]; mode: Mode; level: number; current: number; next: number;
  score: number; highest: number; progress: number; breeze: number; wand: boolean;
  selecting: boolean; lastMerge: number; combo: number; shakeUntil: number;
  endingAt: number; result: Outcome | null; hinted: boolean;
};

export function App() {
  const [records, setRecords] = useState(loadRecords);
  const [collection, setCollection] = useState(false);
  const [confirm, setConfirm] = useState<null | { mode: Mode; level: number }>(null);
  const [, redraw] = useState(0);
  const runRef = useRef<Run | null>(null);
  const update = () => redraw(n => n + 1);

  useEffect(() => {
    setMuted(records.muted);
    try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* Storage is optional. */ }
  }, [records]);

  useEffect(() => {
    const startAudio = () => unlockAudio();
    window.addEventListener('pointerdown', startAudio, { passive: true });
    return () => window.removeEventListener('pointerdown', startAudio);
  }, []);

  function finish(run: Run, result: Outcome) {
    if (run.result) return;
    run.result = result;
    if (result === 'win') {
      sound.win();
      setRecords(old => ({ ...old, unlocked: Math.max(old.unlocked, Math.min(run.level + 1, LEVELS.length - 1)) }));
    } else sound.end();
    update();
  }

  function record(run: Run) {
    setRecords(old => {
      if (run.score <= old[run.mode] && run.highest <= old.highest) return old;
      return { ...old, [run.mode]: Math.max(old[run.mode], run.score), highest: Math.max(old.highest, run.highest) };
    });
  }

  function merged(run: Run, fruit: Merge) {
    if (run.result) return;
    const time = run.world.time;
    run.combo = time - run.lastMerge <= 1.6 ? run.combo + 1 : 1;
    run.lastMerge = time;
    run.score += fruit.tier * 10 * run.combo;
    run.highest = Math.max(run.highest, fruit.tier);
    run.effects.push({ ...fruit, time, combo: run.combo });
    sound.merge(run.combo);
    buzz(22);
    const level = LEVELS[run.level];
    if (run.mode === 'levels' && fruit.tier === level.tier && run.progress < level.count) {
      run.progress++;
      if (run.progress === level.count) run.endingAt = time + .68;
    }
    record(run);
    update();
  }

  function makeRun(mode: Mode, level: number): Run {
    const world = new World({
      merge: fruit => merged(run, fruit),
      land: () => sound.land(),
      overflow: () => finish(run, Number.isFinite(run.endingAt) ? 'win' : 'overflow'),
    });
    const run: Run = { world, effects: [], mode, level, current: drawTier(), next: drawTier(),
      score: 0, highest: 0, progress: 0, breeze: 2, wand: true, selecting: false,
      lastMerge: -Infinity, combo: 0, shakeUntil: 0, endingAt: Infinity, result: null, hinted: false };
    return run;
  }

  if (!runRef.current) runRef.current = makeRun('endless', 0);
  const run = runRef.current;
  const level: Level = LEVELS[run.level];
  const paused = collection || !!confirm;
  const active = !paused && !run.result;
  const ready = active && !Number.isFinite(run.endingAt) && (!level.moves || run.mode !== 'levels' || run.world.drops < level.moves);

  function start(mode: Mode, index: number) {
    runRef.current = makeRun(mode, index);
    setConfirm(null);
    update();
  }

  function requestStart(mode: Mode, index = 0) {
    if (run.world.drops && !run.result) setConfirm({ mode, level: index });
    else start(mode, index);
  }

  function drop(x: number) {
    if (!ready || !run.world.drop(x, run.current)) return;
    run.highest = Math.max(run.highest, run.current);
    run.current = run.next;
    run.next = drawTier();
    sound.drop();
    buzz(10);
    record(run);
    update();
  }

  function upgrade(x: number, y: number) {
    if (!ready || !run.selecting || !run.wand) return;
    if (!run.world.upgradeAt(x, y)) {
      run.hinted = true;
    } else {
      run.wand = false;
      run.selecting = false;
    }
    update();
  }

  function afterStep() {
    if (run.result) return;
    const world = run.world;
    if (world.time >= run.endingAt) finish(run, 'win');
    else if (!Number.isFinite(run.endingAt) && run.mode === 'levels' && level.moves && world.drops >= level.moves &&
      (world.quietFor >= .55 || world.time - world.lastDrop >= 5)) finish(run, 'moves');
  }

  return <main className="app-shell">
    <header className="masthead">
      <div className="brand">
        <OrchardMark />
        <div><h1>云朵果园</h1><p>CLOUDY ORCHARD</p></div>
      </div>
      <div className="header-actions">
        <button type="button" className="icon-button" aria-label={records.muted ? '开启声音' : '静音'}
          aria-pressed={records.muted} onClick={() => {
            const muted = !records.muted;
            setMuted(muted);
            if (!muted) unlockAudio();
            setRecords(old => ({ ...old, muted }));
          }}><Icon name={records.muted ? 'mute' : 'sound'} /></button>
        <button type="button" className="icon-button" aria-label="打开果园图鉴" onClick={() => setCollection(true)}><Icon name="book" /></button>
      </div>
    </header>

    <nav className="mode-tabs" aria-label="游戏模式">
      <button aria-pressed={run.mode === 'endless'} onClick={() => run.mode !== 'endless' && requestStart('endless')}><Icon name="endless" size={17} />无尽解压</button>
      <button aria-pressed={run.mode === 'levels'} onClick={() => run.mode !== 'levels' && requestStart('levels', records.unlocked)}><Icon name="flag" size={15} />果园闯关</button>
    </nav>

    <section className="dash" aria-label="本局状态">
      <div className="stat"><span>当前分数</span><strong>{run.score.toLocaleString()}</strong></div>
      <div className="stat best"><span>历史最高</span><strong>{records[run.mode].toLocaleString()}</strong></div>
      <div className="next"><div><span>下一个</span><small>NEXT</small></div><FruitIcon tier={run.next} size={42} /><span className="sr-only">{CHARACTERS[run.next - 1].name}</span></div>
    </section>

    {run.mode === 'levels' ? <section className="goal" aria-label="关卡目标">
      <div className="goal-line">
        <select aria-label="选择关卡" value={run.level} onChange={e => {
          const index = Number(e.target.value);
          e.currentTarget.value = String(run.level);
          if (index !== run.level) requestStart('levels', index);
        }}>
          {LEVELS.map((item, i) => <option key={item.name} value={i} disabled={i > records.unlocked}>{i + 1}. {item.name}</option>)}
        </select>
        <span>{CHARACTERS[level.tier - 1].name} {run.progress}/{level.count}{level.moves ? ` · 剩 ${level.moves - run.world.drops} 步` : ''}</span>
      </div>
      <progress max={level.count} value={run.progress} aria-label="合成目标进度" />
    </section> : <div className="board-label"><span><Icon name="star" size={12} /> 采 摘 时 间</span><span>THE ORCHARD JAR</span></div>}

    <div className="stage">
      <GameCanvas world={run.world} active={active} interactive={ready} tier={run.current} wand={run.selecting}
        effects={run.effects} shakeUntil={run.shakeUntil} onDrop={drop} onUpgrade={upgrade} afterStep={afterStep} />
    </div>
    <p className={`hint${run.selecting ? ' is-selecting' : ''}`} aria-live="polite">
      {run.selecting ? (run.hinted ? '请轻点罐中尚未满阶的果子' : '星光就绪 · 点一颗果子，让它长大') :
        !ready && active ? '等一等，让果子们慢慢落稳…' : '按住瞄准 · 松手投放 · 同阶相遇会长大'}
    </p>

    <section className="toolbox" aria-label="治愈小道具">
      <button className="tool breeze" disabled={!ready || !run.breeze || !run.world.fruits.length} onClick={() => {
        unlockAudio();
        run.breeze--;
        run.shakeUntil = run.world.time + .47;
        run.world.breeze();
        sound.breeze();
        update();
      }}>
        <i><Icon name="breeze" size={21} /></i><span><strong>微风吹一吹</strong><small>轻轻摇松果园罐</small></span><b>×{run.breeze}</b>
      </button>
      <button className="tool wand" disabled={!ready || !run.wand || !run.world.fruits.some(f => f.tier < CHARACTERS.length)} aria-pressed={run.selecting}
        onClick={() => { unlockAudio(); run.selecting = !run.selecting; run.hinted = false; update(); }}>
        <i><Icon name="wand" size={19} /></i><span><strong>星光魔棒</strong><small>{run.selecting ? '再次点击可取消' : '让一颗果子升级'}</small></span><b>×{run.wand ? 1 : 0}</b>
      </button>
    </section>
    <footer><span>✿</span> 给心情种一颗小果子 <span>✿</span><button className="restart-button" aria-label="重开本局" onClick={() => requestStart(run.mode, run.level)}><Icon name="restart" size={16} /></button></footer>
    {collection && <CollectionModal highest={records.highest} onClose={() => setCollection(false)} />}
    {confirm && <Modal title="换一罐新的果子？" onClose={() => setConfirm(null)}>
      <p className="modal-caption">当前果园罐会清空，已记录的分数和图鉴会保留。</p>
      <div className="result-actions"><button className="secondary-action" onClick={() => setConfirm(null)}>继续采摘</button>
        <button className="primary-action" onClick={() => start(confirm.mode, confirm.level)}>开始新一局</button></div>
    </Modal>}
    {run.result && <ResultModal outcome={run.result} score={run.score} best={records[run.mode]} highest={Math.max(1, run.highest)}
      next={run.result === 'win' && run.level < LEVELS.length - 1}
      onRetry={() => start(run.mode, run.level)} onNext={() => start('levels', run.level + 1)} />}
  </main>;
}
