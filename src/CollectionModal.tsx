import { CHARACTERS } from './game/characters';
import { FruitIcon } from './FruitIcon';
import { Icon } from './Icons';
import { Modal } from './Modal';

export function CollectionModal({ highest, onClose }: { highest: number; onClose: () => void }) {
  return <Modal title="果园图鉴" className="collection-modal" onClose={onClose}>
    <p className="modal-caption">ORCHARD FIELD NOTES · 已收集 {highest} / 10</p>
    <ol className="collection-grid">
      {CHARACTERS.map((fruit, i) => {
        const open = i < highest;
        return <li key={fruit.name} className={open ? '' : 'locked'}>
          <span className="tier-number">NO. {String(i + 1).padStart(2, '0')}</span>
          <FruitIcon tier={i + 1} size={61} />
          <strong>{fruit.name}</strong>
          <small>{open ? fruit.line : <><Icon name="lock" size={12} /> 尚未遇见</>}</small>
        </li>;
      })}
    </ol>
  </Modal>;
}
