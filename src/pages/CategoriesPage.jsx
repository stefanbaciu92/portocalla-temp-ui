import { useState } from 'react';
import RecordActions from '../RecordActions.jsx';
import { useRecords } from '../useRecords.js';

// Ignores case and accents, as the API does
const sameName = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;

export default function CategoriesPage() {
  const { records, busy, error, save, remove, restore } = useRecords('/api/categories');
  const [editing, setEditing] = useState(null);
  const [nameError, setNameError] = useState('');

  function openForm(category) {
    setEditing(category);
    setNameError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = { name: new FormData(form).get('name').trim() };

    const other = records?.find(({ id, name }) => id !== editing?.id && sameName(name, body.name));
    if (other) {
      const hint = other.is_Active ? '' : ' It is inactive, so you can restore it below.';
      setNameError(`A category named "${other.name}" already exists.${hint}`);
      return;
    }

    // New records start hidden unless the API is told otherwise
    if (!editing) body.is_Active = 1;
    save(editing?.id, body, () => {
      setEditing(null);
      form.reset();
    });
  }

  return (
    <section className="card">
      <h1>Categories</h1>
      <form key={editing?.id ?? 'new'} className="form inline" onSubmit={handleSubmit} onChange={() => setNameError('')}>
        <label>
          {editing ? 'Edit name' : 'New category'}
          <input name="name" defaultValue={editing?.name} maxLength={255} required />
        </label>
        <button className="primary" disabled={busy}>
          {editing ? 'Save' : 'Add'}
        </button>
        {editing && (
          <button type="button" onClick={() => openForm(null)}>
            Cancel
          </button>
        )}
      </form>
      {(nameError || error) && (
        <p className="error" role="alert">
          {nameError || error}
        </p>
      )}
      <p>Deleting a category also hides its products in the shop. You can restore it at any time.</p>
      {!records && !error && <p>Loading…</p>}
      {records?.length === 0 && <p>No categories yet.</p>}
      {records?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.is_Active ? 'Active' : <span className="badge">Inactive</span>}</td>
                  <td>
                    <RecordActions
                      record={category}
                      busy={busy}
                      onEdit={() => openForm(category)}
                      onDelete={() => remove(category.id)}
                      onRestore={() => restore(category.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
