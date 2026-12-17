import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function AlertBanner({ outCount, lowCount }) {
  const total = outCount + lowCount;

  if (total === 0) {
    return (
      <div
        role="status"
        className="flex items-center gap-2.5 rounded-2xl bg-ok-tint px-4 py-3 text-sm font-medium text-ok"
      >
        <Icon name="check" className="h-5 w-5 shrink-0" />
        Everything is above its alert level. Nothing to buy right now.
      </div>
    );
  }

  const parts = [];
  if (outCount > 0) parts.push(`${outCount} out of stock`);
  if (lowCount > 0) parts.push(`${lowCount} running low`);

  const tone = outCount > 0 ? 'bg-out text-white' : 'bg-low text-[#2A1A00]';
  const linkTone =
    outCount > 0 ? 'bg-white/15 hover:bg-white/25 text-white' : 'bg-black/10 hover:bg-black/15 text-[#2A1A00]';

  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 ${tone}`}
    >
      <div>
        <p className="font-display text-lg font-bold leading-tight">
          {total} {total === 1 ? 'item needs' : 'items need'} restocking
        </p>
        <p className="text-sm opacity-90">{parts.join(', ')}</p>
      </div>
      <Link
        to="/shopping"
        className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${linkTone}`}
      >
        Open shopping list
      </Link>
    </div>
  );
}
