import { useSyncExternalStore } from 'react';
import { isLoading, subscribe } from './loading.js';

// Blurs the page and blocks clicks while any API call is running
export default function LoadingOverlay() {
  const loading = useSyncExternalStore(subscribe, isLoading);
  if (!loading) return null;
  return (
    <div className="loading-overlay" role="status" aria-label="Loading">
      <div className="spinner" />
    </div>
  );
}
