import { useState } from 'react';
import { api } from '../api.js';
import ProductForm from '../ProductForm.jsx';
import ProductPicture from '../ProductPicture.jsx';
import RecordActions from '../RecordActions.jsx';
import { useDragOrder } from '../useDragOrder.js';
import { useRecords } from '../useRecords.js';

export default function ProductsPage() {
  const { records, setRecords, busy, error, change, remove, restore } =
    useRecords('/api/products');
  const categories = useRecords('/api/categories');
  // A new key gives an empty form, also when the same product is opened again
  const [form, setForm] = useState({ key: 0, product: null });
  const openForm = (product) => setForm(({ key }) => ({ key: key + 1, product }));

  function save({ body, removedIds, images }) {
    const editing = form.product;
    change(async () => {
      const product = editing
        ? await api.patch(`/api/products/${editing.id}`, body)
        : // New records start hidden unless the API is told otherwise
          await api.post('/api/products', { ...body, is_Active: 1 });

      try {
        // Removed first, to make room for the new ones
        for (const id of removedIds) await api.delete(`/api/images/${id}`);
        for (const [index, { id, file, order_number }] of images.entries()) {
          const position = index + 1;
          if (file) {
            const query = `is_Active=1&order_number=${position}`;
            await api.post(`/api/products/${product.id}/images?${query}`, file);
          } else if (order_number !== position) {
            await api.patch(`/api/images/${id}`, { order_number: position });
          }
        }
      } catch (failure) {
        // Opens the saved product, so that trying again doesn't add it twice
        openForm(product);
        throw new Error(
          `The product was saved, but not all image changes were: ${failure.message}. Check its images below.`,
        );
      }
      openForm(null);
    });
  }

  // Without a category the list sets the order of the whole shop, and with one
  // the order inside that category
  const [categoryId, setCategoryId] = useState('');
  const position = categoryId ? 'order_number_by_category' : 'order_number';
  const listed = (records ?? [])
    .filter((product) => !categoryId || String(product.category_id) === categoryId)
    .sort((a, b) => a[position] - b[position]);

  function saveOrder(products) {
    // Shown at once, and replaced by the API's own list when it has answered
    const positions = new Map(products.map(({ id }, index) => [id, index + 1]));
    setRecords(
      records.map((product) =>
        positions.has(product.id) ? { ...product, [position]: positions.get(product.id) } : product,
      ),
    );
    change(() =>
      api.put('/api/products/order', {
        ...(categoryId && { category_id: Number(categoryId) }),
        product_ids: products.map(({ id }) => id),
      }),
    );
  }

  const order = useDragOrder(listed, saveOrder, { enabled: !busy, vertical: true });

  const message = error || categories.error;
  const loaded = records && categories.records;
  return (
    <section className="card">
      <h1>Products</h1>
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
      {!loaded && !message && <p>Loading…</p>}
      {loaded && categories.records.length === 0 && <p>Add a category first.</p>}
      {loaded && categories.records.length > 0 && (
        <ProductForm
          key={form.key}
          product={form.product}
          categories={categories.records}
          busy={busy}
          onSave={save}
          onCancel={() => openForm(null)}
        />
      )}
      {records?.length === 0 && <p>No products yet.</p>}
      {records?.length > 0 && (
        <>
          <label className="filter">
            Order of
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="">All products (home page)</option>
              {categories.records?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.is_Active ? '' : ' (inactive)'}
                </option>
              ))}
            </select>
          </label>
          {listed.length === 0 && <p>No products in this category.</p>}
        </>
      )}
      {listed.length > 0 && (
        <>
          <p>
            Drag the products by ⠿ into the order customers should see
            {categoryId ? ' when they choose this category.' : ' on the home page.'}
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody ref={order.listRef}>
                {listed.map((product, index) => (
                  <tr
                    key={product.id}
                    className={order.itemClass(index)}
                    style={order.itemStyle(index)}
                  >
                    <td>
                      <span
                        {...order.handleProps(index)}
                        className="row-handle drag-handle"
                        aria-label={`${product.name}, position ${index + 1}. Use the arrow keys to move it.`}
                      >
                        ⠿ {index + 1}
                      </span>
                    </td>
                    <td>
                      <div className="small-picture">
                        <ProductPicture
                          imageId={product.main_image_id}
                          needsLogin={!product.is_Active || !product.category_is_Active}
                        />
                      </div>
                    </td>
                    <td>{product.name}</td>
                    <td>{product.price.toFixed(2)}</td>
                    <td>{product.category_name}</td>
                    <td>
                      {product.is_Active ? 'Active' : <span className="badge">Inactive</span>}
                    </td>
                    <td>
                      <RecordActions
                        record={product}
                        busy={busy}
                        onEdit={() => openForm(product)}
                        onDelete={() => remove(product.id)}
                        onRestore={() => restore(product.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
