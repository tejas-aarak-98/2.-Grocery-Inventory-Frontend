import StockGauge from './StockGauge';

// Static sample rows for the sign-in side panel (not real data)
const SAMPLE = [
  { name: 'Toor dal', quantity: 2.5, unit: 'kg', minThreshold: 1, status: 'IN_STOCK' },
  { name: 'Mustard oil', quantity: 0.8, unit: 'L', minThreshold: 1, status: 'LOW_STOCK' },
  { name: 'Milk', quantity: 0, unit: 'L', minThreshold: 1, status: 'OUT_OF_STOCK' },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-ink p-10 text-white md:flex">
        <span className="font-display text-xl font-bold">Shared Pantry</span>
        <div className="max-w-sm">
          <h2 className="font-display text-4xl font-bold leading-tight">
            Know what is in the kitchen before you leave for the market.
          </h2>
          <ul className="mt-8 space-y-5">
            {SAMPLE.map((s) => (
              <li key={s.name}>
                <p className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-white/70">
                    {s.quantity} {s.unit}
                  </span>
                </p>
                <div className="[&>div]:bg-white/20 [&_.bg-ink]:bg-white">
                  <StockGauge {...s} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/60">One list the whole house keeps up to date.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 pt-[calc(2.5rem+env(safe-area-inset-top))]">
        <div className="w-full max-w-sm">
          <p className="mb-6 font-display text-xl font-bold text-brand md:hidden">Shared Pantry</p>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mb-6 mt-1.5 text-ink-soft">{subtitle}</p>
          {children}
          <div className="mt-6 text-sm text-ink-soft">{footer}</div>
        </div>
      </main>
    </div>
  );
}
