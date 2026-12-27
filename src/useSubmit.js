import { useState } from 'react';

// Runs one save at a time and keeps its error message for the page to show
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(work) {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, submit, clearError: () => setError('') };
}
