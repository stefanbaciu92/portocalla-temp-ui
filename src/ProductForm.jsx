import { useEffect, useState } from 'react';
import { api } from './api.js';
import ProductImages from './ProductImages.jsx';

// Adds a product, or edits the given one
export default function ProductForm({ product, categories, busy, onSave, onCancel }) {
  // In display order: stored images have an id, new ones a file. null until loaded.
  const [images, setImages] = useState(product ? null : []);
  const [removedIds, setRemovedIds] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!product) return;
    const controller = new AbortController();
    api
      .get(`/api/products/${product.id}/images`, controller.signal)
      .then((stored) =>
        setImages(
          stored.filter((image) => image.is_Active).map((image) => ({ ...image, key: image.id })),
        ),
      )
      .catch((failure) => controller.signal.aborted || setError(failure.message));
    return () => controller.abort();
  }, [product]);

  function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    onSave({
      body: {
        name: fields.name,
        description: fields.description.trim() || null,
        price: Number(fields.price),
        category_id: Number(fields.category_id),
      },
      removedIds,
      images: images ?? [],
    });
  }

  function removeImage(image) {
    setImages(images.filter((other) => other !== image));
    if (image.id) setRemovedIds([...removedIds, image.id]);
  }

  return (
    <form className="form inline" onSubmit={handleSubmit}>
      <label>
        {product ? 'Edit name' : 'New product'}
        <input name="name" defaultValue={product?.name} maxLength={255} required />
      </label>
      <label>
        Price
        <input
          name="price"
          type="number"
          min="0"
          max="99999999.99"
          step="0.01"
          defaultValue={product?.price}
          required
        />
      </label>
      <label>
        Category
        <select name="category_id" defaultValue={product?.category_id ?? ''} required>
          <option value="" disabled>
            Choose…
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {category.is_Active ? '' : ' (inactive)'}
            </option>
          ))}
        </select>
      </label>
      <label className="wide">
        Description (optional)
        <textarea
          name="description"
          rows={3}
          maxLength={5000}
          defaultValue={product?.description ?? ''}
        />
      </label>
      {images && <ProductImages images={images} onChange={setImages} onRemove={removeImage} />}
      {error && (
        <p className="error" role="alert">
          Could not load the images: {error}
        </p>
      )}
      <button className="primary" disabled={busy}>
        {product ? 'Save' : 'Add'}
      </button>
      {product && (
        <button type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
