import { useMemo, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import Icon from '../components/Icon';
import ItemCard from '../components/ItemCard';
import { useInventory } from '../context/InventoryContext';
import { CATEGORIES } from '../utils/format';

export default function Dashboard() {
  const { items, loading, error, refresh, adjust, outCount, lowCount } = useInventory();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (i) => (category === 'All' || i.category === category) && (!q || i.name.toLowerCase().includes(q))
    );
  }, [items, search, category]);

  return (
    <div className="space-y-5">
      <AlertBanner outCount={outCount} lowCount={lowCount} />

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kitchen stock</h1>
          <p className="text-sm text-ink-mute">
            {items.length} {items.length === 1 ? 'item' : 'items'} tracked
          </p>
        </div>
        <button
          type="button"
          onClick={() => refresh()}
          className="btn btn-secondary px-3"
          aria-label="Refresh stock"
        >
          <Icon name="refresh" className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-mute"
          />
          <input
            type="search"
            className="input pl-11"
            placeholder="Search items"
            aria-label="Search items by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="-mx-4 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by category">
          <div className="flex w-max gap-2">
            {['All', ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                  category === c
                    ? 'border-ink bg-ink text-white'
                    : 'border-paper-line bg-paper-card text-ink-soft hover:bg-paper'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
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
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="panel h-52 animate-pulse bg-paper-line/40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="font-display text-lg font-bold">
            {items.length === 0 ? 'No items yet' : 'No items match your filters'}
          </p>
          <p className="mt-1 text-sm text-ink-mute">
            {items.length === 0
              ? 'An admin can add the first items from the Admin tab.'
              : 'Try a different search or choose All categories.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} onAdjust={adjust} />
          ))}
        </div>
      )}
    </div>
  );
}
