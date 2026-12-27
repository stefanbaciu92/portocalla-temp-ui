import { useRef, useState } from 'react';
import Preview from './Preview.jsx';
import { useDragOrder } from './useDragOrder.js';

const MAX_IMAGES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// images are in display order, and the first one is the main image
export default function ProductImages({ images, onChange, onRemove }) {
  const [error, setError] = useState('');
  const nextKey = useRef(0);
  const order = useDragOrder(images, onChange);
  const free = MAX_IMAGES - images.length;

  function addFiles(event) {
    const chosen = [...event.target.files];
    event.target.value = ''; // so that the same file can be chosen again
    const usable = chosen.filter((file) => TYPES.includes(file.type) && file.size <= MAX_BYTES);

    const problems = [];
    if (usable.length < chosen.length) {
      problems.push('Images must be JPEG, PNG, WebP or GIF files of up to 10 MB.');
    }
    if (usable.length > free) problems.push(`A product can have up to ${MAX_IMAGES} images.`);
    setError(problems.join(' '));

    const added = usable.slice(0, free);
    onChange([...images, ...added.map((file) => ({ key: `new-${nextKey.current++}`, file }))]);
  }

  return (
    <div className="images wide">
      <label>
        Images ({images.length} of {MAX_IMAGES})
        <input
          type="file"
          accept={TYPES.join(',')}
          multiple
          disabled={free <= 0}
          onChange={addFiles}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {images.length > 0 && (
        <div className="image-box">
          <small>Drag the images into the order you want. The first one is the main image.</small>
          <ol ref={order.listRef}>
            {images.map((image, index) => {
              const label = `Image ${index + 1}`;
              return (
                <li
                  key={image.key}
                  className={order.itemClass(index)}
                  style={order.itemStyle(index)}
                >
                  <div
                    {...order.handleProps(index)}
                    className="thumbnail drag-handle"
                    aria-label={`${label}. Use the arrow keys to move it.`}
                  >
                    <Preview id={image.id} file={image.file} alt={label} />
                    <span className="badge">{index === 0 ? 'Main' : index + 1}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    onClick={() => onRemove(image)}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
