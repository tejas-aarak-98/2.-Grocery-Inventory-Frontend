const BADGES = {
  OUT_OF_STOCK: { label: 'Out of stock', className: 'bg-out text-white' },
  LOW_STOCK: { label: 'Low stock', className: 'bg-low text-[#2A1A00]' },
  IN_STOCK: { label: 'In stock', className: 'bg-ok text-white' },
};

export default function StatusBadge({ status }) {
  const badge = BADGES[status] || BADGES.IN_STOCK;
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}
