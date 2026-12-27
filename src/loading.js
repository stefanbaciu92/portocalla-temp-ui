// Knows whether any API call is running. api.js reports every call here, and
// LoadingOverlay.jsx shows it.

// Most calls take a few milliseconds, which would only make the screen flicker
const SHOW_AT_LEAST = 300;
// Keeps the overlay up between calls that follow each other
const HIDE_DELAY = 50;

const listeners = new Set();
let running = 0;
let visible = false;
let shownAt = 0;
let hideTimer;

function setVisible(value) {
  visible = value;
  listeners.forEach((listener) => listener());
}

function start() {
  running += 1;
  clearTimeout(hideTimer);
  if (visible) return;
  shownAt = Date.now();
  setVisible(true);
}

function finish() {
  running -= 1;
  if (running > 0) return;
  const remaining = shownAt + SHOW_AT_LEAST - Date.now();
  hideTimer = setTimeout(() => setVisible(false), Math.max(HIDE_DELAY, remaining));
}

// Shows the overlay until the work is done, also when it fails
export async function whileLoading(work) {
  start();
  try {
    return await work();
  } finally {
    finish();
  }
}

export const isLoading = () => visible;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
