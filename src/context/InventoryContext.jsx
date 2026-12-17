import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { itemsApi } from '../api/services';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { computeStatus, getErrorMessage, roundQty } from '../utils/format';

const InventoryContext = createContext(null);
const POLL_MS = 30000; // keep every household member's screen in sync

export function InventoryProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const inflight = useRef(0); // quantity requests currently pending
  const mutations = useRef(0); // bumps on every +/-; lets us discard stale fetches
  const queues = useRef(new Map()); // itemId -> tail of that item's request chain
  const pendingPerItem = useRef(new Map());

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (inflight.current > 0) return; // don't overwrite optimistic changes
    const version = mutations.current;
    try {
      const data = await itemsApi.list();
      if (mutations.current === version && inflight.current === 0) {
        setItems(data);
      }
      setError('');
    } catch (e) {
      if (!silent) setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const tick = () => {
      if (document.visibilityState === 'visible') refresh({ silent: true });
    };
    const id = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refresh]);

  /**
   * Quick +/- : update the screen immediately, then confirm with the server.
   * Requests for the same item are sent one after another so the last tap always wins.
   */
  const adjust = useCallback(
    (item, delta) => {
      const id = item.id;
      mutations.current += 1;

      setItems((prev) =>
        prev.map((i) => {
          if (i.id !== id) return i;
          const quantity = Math.max(0, roundQty(i.quantity + delta));
          return {
            ...i,
            quantity,
            status: computeStatus(quantity, i.minThreshold),
            updatedBy: user?.name ?? i.updatedBy,
            updatedAt: new Date().toISOString(),
          };
        })
      );

      inflight.current += 1;
      pendingPerItem.current.set(id, (pendingPerItem.current.get(id) || 0) + 1);

      const tail = queues.current.get(id) || Promise.resolve();
      const next = tail
        .then(() => itemsApi.adjust(id, delta))
        .then(
          (saved) => ({ saved }),
          (err) => ({ err })
        )
        .then((result) => {
          const left = (pendingPerItem.current.get(id) || 1) - 1;
          if (left <= 0) pendingPerItem.current.delete(id);
          else pendingPerItem.current.set(id, left);
          inflight.current -= 1;
          if (queues.current.get(id) === next && left <= 0) queues.current.delete(id);

          if (result.err) {
            toast.error(getErrorMessage(result.err));
            if (left <= 0) refresh({ silent: true }); // resync with the server
          } else if (left <= 0) {
            setItems((prev) => prev.map((i) => (i.id === result.saved.id ? result.saved : i)));
          }
        });
      queues.current.set(id, next);
    },
    [user, toast, refresh]
  );

  const value = useMemo(() => {
    const out = items.filter((i) => i.status === 'OUT_OF_STOCK');
    const low = items.filter((i) => i.status === 'LOW_STOCK');
    const byName = (a, b) => a.name.localeCompare(b.name);
    return {
      items,
      loading,
      error,
      refresh,
      adjust,
      outCount: out.length,
      lowCount: low.length,
      // Shopping list: most urgent (out of stock) first
      shoppingList: [...out.sort(byName), ...low.sort(byName)],
    };
  }, [items, loading, error, refresh, adjust]);

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used inside InventoryProvider');
  return ctx;
}
