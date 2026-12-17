export const CATEGORIES = ['Dal', 'Oil', 'Spices', 'Dairy', 'Vegetables', 'Others'];
export const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'pkt'];

// Step sizes offered on the quick +/- controls, per unit
export const STEP_OPTIONS = {
  kg: [0.1, 0.25, 0.5, 1],
  L: [0.1, 0.25, 0.5, 1],
  g: [50, 100, 250, 500],
  ml: [50, 100, 250, 500],
  pcs: [1, 2, 5, 10],
  pkt: [1, 2, 5, 10],
};
export const DEFAULT_STEP = { kg: 0.5, L: 0.5, g: 100, ml: 100, pcs: 1, pkt: 1 };

export function roundQty(value) {
  return Math.round(value * 1000) / 1000;
}

/** "2.5", "0.25", "100" (no trailing zeros) */
export function formatQty(value) {
  return String(Number(Number(value).toFixed(3)));
}

/** Mirrors the backend rule so +/- feels instant before the server confirms. */
export function computeStatus(quantity, minThreshold) {
  if (quantity <= 0) return 'OUT_OF_STOCK';
  if (quantity <= minThreshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export function timeAgo(iso) {
  if (!iso) return '';
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function dayLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function getErrorMessage(error) {
  if (!error?.response) {
    return error?.code === 'ECONNABORTED'
      ? 'The server took too long to respond. Try again in a moment.'
      : "Can't reach the server. Check your connection and try again.";
  }
  return error.response.data?.message || 'Something went wrong. Please try again.';
}
