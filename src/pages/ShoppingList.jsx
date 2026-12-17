import ItemCard from '../components/ItemCard';
import { useInventory } from '../context/InventoryContext';
import { useToast } from '../context/ToastContext';
import { formatQty } from '../utils/format';

function buildListText(shoppingList) {
  const out = shoppingList.filter((i) => i.status === 'OUT_OF_STOCK');
  const low = shoppingList.filter((i) => i.status === 'LOW_STOCK');
  const lines = ['Shopping list'];
  if (out.length) {
    lines.push('', 'Out of stock:');
    out.forEach((i) => lines.push(`- ${i.name}`));
  }
  if (low.length) {
    lines.push('', 'Running low:');
    low.forEach((i) => lines.push(`- ${i.name} (${formatQty(i.quantity)} ${i.unit} left)`));
  }
  return lines.join('\n');
}

export default function ShoppingList() {
  const { shoppingList, loading, error, refresh, adjust, outCount, lowCount } = useInventory();
  const toast = useToast();

  async function copyList() {
    try {
      await navigator.clipboard.writeText(buildListText(shoppingList));
      toast.success('Shopping list copied');
    } catch {
      toast.error('Could not copy. Use the WhatsApp button instead.');
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(buildListText(shoppingList))}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Shopping list</h1>
          <p className="text-sm text-ink-mute">
            {outCount} out of stock, {lowCount} running low. Restock here after you buy.
          </p>
        </div>
        {shoppingList.length > 0 && (
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary" onClick={copyList}>
              Copy list
            </button>
            <a className="btn btn-primary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="panel flex items-center justify-between gap-3 border-out/40 p-4">
          <p className="text-sm font-medium text-out">{error}</p>
          <button type="button" className="btn btn-secondary" onClick={() => refresh()}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((n) => (
            <div key={n} className="panel h-52 animate-pulse bg-paper-line/40" />
          ))}
        </div>
      ) : shoppingList.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="font-display text-lg font-bold">Nothing to buy</p>
          <p className="mt-1 text-sm text-ink-mute">Every item is above its alert level.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shoppingList.map((item) => (
            <ItemCard key={item.id} item={item} onAdjust={adjust} />
          ))}
        </div>
      )}
    </div>
  );
}
