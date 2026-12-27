// The buttons at the end of each row on the admin pages
export default function RecordActions({ record, busy, onEdit, onDelete, onRestore }) {
  return (
    <div className="actions">
      <button type="button" disabled={busy} onClick={onEdit}>
        Edit
      </button>
      {record.is_Active ? (
        <button type="button" disabled={busy} onClick={onDelete}>
          Delete
        </button>
      ) : (
        <button type="button" disabled={busy} onClick={onRestore}>
          Restore
        </button>
      )}
    </div>
  );
}
