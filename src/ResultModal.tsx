import { CHARACTERS } from './game/characters';
import { FruitIcon } from './FruitIcon';
import { Modal } from './Modal';

export type Outcome = 'win' | 'overflow' | 'moves';

export function ResultModal({ outcome, score, best, highest, next, onRetry, onNext }: {
  outcome: Outcome; score: number; best: number; highest: number; next: boolean;
  onRetry: () => void; onNext: () => void;
}) {
  return <Modal title={outcome === 'win' ? '收获一份晴天！' : '今天的采摘结束啦'} className="result-modal">
    <p className="modal-caption">{outcome === 'win' ? '关卡完成 · HARVEST COMPLETE' : outcome === 'moves' ? '步数用完啦 · TAKE A BREATH' : '果园罐装满啦 · TAKE A BREATH'}</p>
    <div className="result-fruit"><FruitIcon tier={highest} size={108} /></div>
    <p className="result-rank">{score >= 500 ? '云端果园主' : score >= 150 ? '甜心采摘员' : '见习种植家'}</p>
    <div className="result-scores">
      <div><span>本局得分</span><strong>{score}</strong></div>
      <div><span>历史最佳</span><strong>{best}</strong></div>
    </div>
    <p className="modal-caption">本局最高阶 · {CHARACTERS[highest - 1].name}</p>
    <div className="result-actions">
      <button className={next ? 'secondary-action' : 'primary-action'} onClick={onRetry}>再来一局</button>
      {next && <button className="primary-action" onClick={onNext}>下一关 →</button>}
    </div>
  </Modal>;
}
