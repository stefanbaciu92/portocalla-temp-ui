import { useEffect, useRef, useState } from 'react';

const EDGE = 80; // pixels from the top or bottom of the window where dragging scrolls
const STEPS = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

function moved(list, from, to) {
  const result = [...list];
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

// Lets people drag the children of an element into another order. Pointer events
// work with a mouse and with a finger, unlike the browser's own drag and drop.
// The items change places when the pointer is released.
//
// Put listRef on the parent, itemClass(index) and itemStyle(index) on each child,
// and handleProps(index) on the part of it to drag, which needs the CSS class
// "drag-handle". With vertical, items move only up and down, as in a table.
export function useDragOrder(items, onChange, { enabled = true, vertical = false } = {}) {
  const listRef = useRef(null);
  const pointer = useRef(null);
  // While dragging: { from, to, startX, startY, x, y }, measured from the page's top left
  const [drag, setDrag] = useState(null);

  function update() {
    const { x, y } = pointer.current;
    // The dragged item ignores the pointer, so this finds the one below it
    const below = document.elementFromPoint(x, y);
    const index = [...listRef.current.children].findIndex((item) => item.contains(below));
    setDrag(
      (current) =>
        current && {
          ...current,
          to: index === -1 ? current.from : index,
          x: vertical ? 0 : x + window.scrollX - current.startX,
          y: y + window.scrollY - current.startY,
        },
    );
  }

  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const timer = setInterval(() => {
      const { y } = pointer.current;
      const step = y < EDGE ? -12 : y > window.innerHeight - EDGE ? 12 : 0;
      if (!step) return;
      window.scrollBy(0, step);
      update();
    }, 16);
    return () => clearInterval(timer);
  }, [dragging]);

  function start(event, index) {
    if (event.button !== 0 || !enabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.clientX, y: event.clientY };
    setDrag({
      from: index,
      to: index,
      startX: event.clientX + window.scrollX,
      startY: event.clientY + window.scrollY,
      x: 0,
      y: 0,
    });
  }

  function move(event) {
    if (!drag) return;
    pointer.current = { x: event.clientX, y: event.clientY };
    update();
  }

  function end() {
    if (drag && drag.to !== drag.from) onChange(moved(items, drag.from, drag.to));
    setDrag(null);
  }

  function moveWithKeys(event, index) {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const to = index + step;
    if (enabled && to >= 0 && to < items.length) onChange(moved(items, index, to));
  }

  return {
    listRef,
    itemClass: (index) => {
      if (drag?.from === index) return 'dragged';
      return drag?.to === index ? 'drag-target' : undefined;
    },
    itemStyle: (index) =>
      drag?.from === index ? { translate: `${drag.x}px ${drag.y}px` } : undefined,
    handleProps: (index) => ({
      role: 'button',
      tabIndex: 0,
      onPointerDown: (event) => start(event, index),
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: () => setDrag(null),
      onKeyDown: (event) => moveWithKeys(event, index),
    }),
  };
}
