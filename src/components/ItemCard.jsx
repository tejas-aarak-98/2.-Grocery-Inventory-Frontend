import { memo, useState } from 'react';
import Icon from './Icon';
import StatusBadge from './StatusBadge';
import StockGauge from './StockGauge';
import { DEFAULT_STEP, STEP_OPTIONS, formatQty, timeAgo } from '../utils/format';

function ItemCard({ item, onAdjust }) {
  const options = STEP_OPTIONS[item.unit] || [1];
  const [stepIndex, setStepIndex] = useState(() =>
    Math.max(0, options.indexOf(DEFAULT_STEP[item.unit]))
  );
  const step = options[stepIndex] ?? options[0];
  const isOut = item.status === 'OUT_OF_STOCK';

  const cycleStep = () => setStepIndex((i) => (i + 1) % options.length);

  return (
    <article
      className={`panel flex flex-col gap-3 p-4 ${isOut ? 'border-out/40 bg-out-tint' : ''}`}
      aria-label={item.name}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold leading-tight">{item.name}</h3>
          <p className="text-sm text-ink-mute">{item.category}</p>
        </div>
        <StatusBadge status={item.status} />
      </header>

      <div>
        <p className="mb-2 flex items-baseline gap-1.5">
          <span className="font-display text-3xl font-bold tabular-nums">
            {formatQty(item.quantity)}
          </span>
          <span className="text-base font-medium text-ink-soft">{item.unit}</span>
        </p>
        <StockGauge
          quantity={item.quantity}
          minThreshold={item.minThreshold}
          unit={item.unit}
          status={item.status}
        />
        <p className="mt-1.5 text-xs text-ink-mute">
          Alert at {formatQty(item.minThreshold)} {item.unit} or less
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onAdjust(item, -step)}
          disabled={item.quantity <= 0}
          aria-label={`Use ${formatQty(step)} ${item.unit} of ${item.name}`}
          className="grid h-12 w-12 place-items-center rounded-xl border border-paper-line bg-paper-card text-ink transition-colors hover:bg-paper active:bg-paper-line disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="minus" className="h-6 w-6" />
        </button>

        <button
          type="button"
          onClick={cycleStep}
          aria-label={`Change step size, currently ${formatQty(step)} ${item.unit}`}
          className="rounded-lg px-3 py-2 text-center text-sm font-semibold text-ink-soft hover:bg-paper"
        >
          {formatQty(step)} {item.unit}
          <span className="block text-[11px] font-normal text-ink-mute">per tap, tap to change</span>
        </button>

        <button
          type="button"
          onClick={() => onAdjust(item, step)}
          aria-label={`Add ${formatQty(step)} ${item.unit} of ${item.name}`}
          className="grid h-12 w-12 place-items-center rounded-xl bg-brand text-white transition-colors hover:bg-brand-dark active:bg-brand-dark"
        >
          <Icon name="plus" className="h-6 w-6" />
        </button>
      </div>

      <footer className="text-xs text-ink-mute">
        {item.updatedBy ? `Updated by ${item.updatedBy}, ${timeAgo(item.updatedAt)}` : 'Not updated yet'}
      </footer>
    </article>
  );
}

export default memo(ItemCard);
