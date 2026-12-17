import { formatQty } from '../utils/format';

const FILL = {
  OUT_OF_STOCK: 'bg-out',
  LOW_STOCK: 'bg-low',
  IN_STOCK: 'bg-ok',
};

/** Bar = how much is left. The tick mark = the alert level (minThreshold). */
export default function StockGauge({ quantity, minThreshold, unit, status }) {
  const max = Math.max(quantity, minThreshold * 2, 1);
  const fill = Math.min(100, (quantity / max) * 100);
  const tick = Math.min(100, (minThreshold / max) * 100);

  return (
    <div
      className="relative h-2.5 rounded-full bg-paper-line"
      role="img"
      aria-label={`${formatQty(quantity)} ${unit} left, alert level ${formatQty(minThreshold)} ${unit}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${FILL[status] || FILL.IN_STOCK}`}
        style={{ width: `${fill}%` }}
      />
      {minThreshold > 0 && (
        <div
          className="absolute -top-[3px] h-4 w-0.5 rounded bg-ink"
          style={{ left: `calc(${tick}% - 1px)` }}
        />
      )}
    </div>
  );
}
