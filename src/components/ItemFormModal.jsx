import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { itemsApi } from '../api/services';
import { CATEGORIES, UNITS, getErrorMessage } from '../utils/format';

/** Add (item = null) or edit an item. Admin only. */
export default function ItemFormModal({ item, onClose, onSaved }) {
  const editing = Boolean(item);
  const [form, setForm] = useState({
    name: item?.name ?? '',
    category: item?.category ?? CATEGORIES[0],
    unit: item?.unit ?? UNITS[0],
    quantity: item ? String(item.quantity) : '0',
    minThreshold: item ? String(item.minThreshold) : '1',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const nameRef = useRef(null);
  // Keep the latest onClose without re-running the effect (which would steal focus on every re-render)
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const quantity = Number(form.quantity);
    const minThreshold = Number(form.minThreshold);
    if (!form.name.trim()) return setError('Enter an item name.');
    if (form.quantity === '' || Number.isNaN(quantity) || quantity < 0)
      return setError('Quantity must be 0 or more.');
    if (form.minThreshold === '' || Number.isNaN(minThreshold) || minThreshold < 0)
      return setError('Alert level must be 0 or more.');

    const payload = {
      name: form.name.trim(),
      category: form.category,
      unit: form.unit,
      quantity,
      minThreshold,
    };

    setSaving(true);
    try {
      const saved = editing ? await itemsApi.update(item.id, payload) : await itemsApi.create(payload);
      onSaved(saved, editing);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:max-w-md sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="item-form-title" className="text-xl font-bold">
            {editing ? 'Edit item' : 'Add item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-xl text-ink-soft hover:bg-paper"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="item-name" className="label">Name</label>
            <input
              id="item-name"
              ref={nameRef}
              className="input"
              value={form.name}
              onChange={set('name')}
              maxLength={100}
              placeholder="Toor dal"
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="item-category" className="label">Category</label>
              <select id="item-category" className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="item-unit" className="label">Unit</label>
              <select id="item-unit" className="input" value={form.unit} onChange={set('unit')}>
                {UNITS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="item-qty" className="label">In stock now</label>
              <input
                id="item-qty"
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={form.quantity}
                onChange={set('quantity')}
              />
            </div>
            <div>
              <label htmlFor="item-threshold" className="label">Alert at or below</label>
              <input
                id="item-threshold"
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={form.minThreshold}
                onChange={set('minThreshold')}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-out-tint px-3.5 py-2.5 text-sm font-medium text-out">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" className="btn btn-secondary flex-1" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
