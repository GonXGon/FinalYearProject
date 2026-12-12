import { Bookmark } from 'lucide-react';
import { useSaved } from '../context/SavedContext';

export default function SaveButton({ collection, id, name }) {
  const { items, save, remove } = useSaved();
  const saved = Boolean(items[collection]?.[id]);

  return (
    <button
      type="button"
      className={saved ? 'save save--on' : 'save'}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={() => (saved ? remove(collection, id) : save(collection, id, name))}
    >
      <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      <span aria-hidden="true">{saved ? 'Saved' : 'Save'}</span>
    </button>
  );
}
