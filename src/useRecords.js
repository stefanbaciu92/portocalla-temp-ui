import { useEffect, useState } from 'react';
import { api, getAll } from './api.js';
import { useSubmit } from './useSubmit.js';

// Lists every record at a path and saves changes to it. Used by the admin pages.
export function useRecords(path) {
  const [records, setRecords] = useState(null);
  const { busy, error, submit } = useSubmit();

  useEffect(() => {
    const controller = new AbortController();
    submit(() =>
      getAll(path, controller.signal)
        .then(setRecords)
        .catch((failure) => {
          if (!controller.signal.aborted) throw failure;
        }),
    );
    return () => controller.abort();
  }, [path]);

  // Loads the list again after each change, because it can move other rows.
  // Also after a failure, because the first part of the work may have been saved.
  const change = (work, onDone) =>
    submit(async () => {
      try {
        await work();
        onDone?.();
      } finally {
        setRecords(await getAll(path));
      }
    });

  return {
    records,
    setRecords,
    busy,
    error,
    change,
    // Creates a record, or updates it when there is an id
    save: (id, body, onDone) =>
      change(() => (id ? api.patch(`${path}/${id}`, body) : api.post(path, body)), onDone),
    // The API hides a deleted record instead of removing it, so it can be restored
    remove: (id) => change(() => api.delete(`${path}/${id}`)),
    restore: (id) => change(() => api.patch(`${path}/${id}`, { is_Active: 1 })),
  };
}
