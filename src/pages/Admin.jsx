import { useCallback, useEffect, useState } from 'react';
import Icon from '../components/Icon';
import ItemFormModal from '../components/ItemFormModal';
import StatusBadge from '../components/StatusBadge';
import { itemsApi, usersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
import { useToast } from '../context/ToastContext';
import { formatQty, getErrorMessage } from '../utils/format';

export default function Admin() {
  const [tab, setTab] = useState('items');

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Admin</h1>

      <div role="tablist" aria-label="Admin sections" className="inline-flex rounded-xl bg-paper-line/60 p-1">
        {[
          ['items', 'Items'],
          ['members', 'Members'],
        ].map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
              tab === key ? 'bg-paper-card text-ink shadow-sm' : 'text-ink-soft'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'items' ? <ItemsAdmin /> : <MembersAdmin />}
    </div>
  );
}

/* ----------------------------------------------------------------- ITEMS */

function ItemsAdmin() {
  const { items, loading, refresh } = useInventory();
  const toast = useToast();
  const [modal, setModal] = useState(null); // null = closed, { item } = open (item null = add)

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}"? Its activity history stays.`)) return;
    try {
      await itemsApi.remove(item.id);
      toast.success(`Deleted ${item.name}`);
      refresh();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  }

  function handleSaved(saved, wasEditing) {
    setModal(null);
    toast.success(wasEditing ? `Saved ${saved.name}` : `Added ${saved.name}`);
    refresh();
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-mute">Add items, change alert levels, or remove things you no longer track.</p>
        <button type="button" className="btn btn-primary shrink-0" onClick={() => setModal({ item: null })}>
          <Icon name="plus" className="h-4 w-4" />
          Add item
        </button>
      </div>

      {loading ? (
        <div className="panel h-48 animate-pulse bg-paper-line/40" aria-busy="true" />
      ) : items.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="font-display text-lg font-bold">No items yet</p>
          <p className="mt-1 text-sm text-ink-mute">Use Add item to create the first one.</p>
        </div>
      ) : (
        <ul className="panel divide-y divide-paper-line">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="text-sm text-ink-mute">
                  {item.category}, {formatQty(item.quantity)} {item.unit} in stock, alert at{' '}
                  {formatQty(item.minThreshold)} {item.unit}
                </p>
              </div>
              <span className="hidden sm:block">
                <StatusBadge status={item.status} />
              </span>
              <button
                type="button"
                onClick={() => setModal({ item })}
                aria-label={`Edit ${item.name}`}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink-soft hover:bg-paper"
              >
                <Icon name="edit" />
              </button>
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Delete ${item.name}`}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-out hover:bg-out-tint"
              >
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {modal && (
        <ItemFormModal item={modal.item} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
    </section>
  );
}

/* --------------------------------------------------------------- MEMBERS */

function MembersAdmin() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      setUsers(await usersApi.list());
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRole(u) {
    const role = u.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    const verb = role === 'ADMIN' ? 'make an admin' : 'change to a member';
    if (!window.confirm(`${u.name}: ${verb}?`)) return;
    try {
      await usersApi.setRole(u.id, role);
      toast.success(`${u.name} is now ${role === 'ADMIN' ? 'an admin' : 'a member'}. They need to sign in again to see the change.`);
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  }

  async function remove(u) {
    if (!window.confirm(`Remove ${u.name} (${u.email})? They will be signed out and lose access.`)) return;
    try {
      await usersApi.remove(u.id);
      toast.success(`Removed ${u.name}`);
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  }

  return (
    <section className="space-y-4">
      <p className="text-sm text-ink-mute">Everyone who has an account. Admins can edit items and manage members.</p>

      {error && (
        <p role="alert" className="rounded-xl bg-out-tint px-4 py-3 text-sm font-medium text-out">
          {error}
        </p>
      )}

      {loading ? (
        <div className="panel h-48 animate-pulse bg-paper-line/40" aria-busy="true" />
      ) : (
        <ul className="panel divide-y divide-paper-line">
          {users.map((u) => {
            const isMe = u.id === me.id;
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate font-semibold">
                    {u.name} {isMe && <span className="text-sm font-normal text-ink-mute">(you)</span>}
                  </p>
                  <p className="truncate text-sm text-ink-mute">{u.email}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    u.role === 'ADMIN' ? 'bg-brand-tint text-brand-dark' : 'bg-paper text-ink-soft'
                  }`}
                >
                  {u.role === 'ADMIN' ? 'Admin' : 'Member'}
                </span>
                {!isMe && (
                  <div className="flex gap-2">
                    <button type="button" className="btn btn-secondary px-3 py-2" onClick={() => toggleRole(u)}>
                      {u.role === 'ADMIN' ? 'Make member' : 'Make admin'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary px-3 py-2 text-out"
                      onClick={() => remove(u)}
                      aria-label={`Remove ${u.name}`}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
