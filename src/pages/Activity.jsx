import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import { logsApi } from '../api/services';
import { dayLabel, formatTime, getErrorMessage } from '../utils/format';

export default function Activity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      setLogs(await logsApi.list());
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Group consecutive entries by day: Today, Yesterday, Mon 14 Dec ...
  const groups = useMemo(() => {
    const map = new Map();
    for (const log of logs) {
      const key = dayLabel(log.createdAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(log);
    }
    return [...map.entries()];
  }, [logs]);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Recent activity</h1>
          <p className="text-sm text-ink-mute">Who used or restocked what, latest 50 changes.</p>
        </div>
        <button type="button" className="btn btn-secondary px-3" onClick={load} aria-label="Refresh activity">
          <Icon name="refresh" className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-out-tint px-4 py-3 text-sm font-medium text-out">
          {error}
        </p>
      )}

      {loading ? (
        <div className="panel h-64 animate-pulse bg-paper-line/40" aria-busy="true" />
      ) : logs.length === 0 && !error ? (
        <div className="panel p-8 text-center">
          <p className="font-display text-lg font-bold">No activity yet</p>
          <p className="mt-1 text-sm text-ink-mute">Changes appear here as soon as someone taps + or -.</p>
        </div>
      ) : (
        groups.map(([day, entries]) => (
          <section key={day} aria-label={day}>
            <h2 className="mb-2 text-base font-bold text-ink-soft">{day}</h2>
            <ul className="panel divide-y divide-paper-line">
              {entries.map((l) => {
                const used = l.action === 'USED';
                return (
                  <li key={l.id} className="flex items-center gap-3 px-4 py-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                        used ? 'bg-paper text-ink-soft' : 'bg-ok-tint text-ok'
                      }`}
                    >
                      <Icon name={used ? 'minus' : 'plus'} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">
                        <span className="font-semibold">{l.userName}</span> {used ? 'used' : 'restocked'}{' '}
                        <span className="font-semibold">{l.itemName}</span>
                      </p>
                      <p className="text-xs text-ink-mute">{formatTime(l.createdAt)}</p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold tabular-nums ${used ? 'text-ink-soft' : 'text-ok'}`}
                    >
                      {l.changeAmount}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
