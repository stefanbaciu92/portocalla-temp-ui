import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { getAll } from '../api.js';
import { useAuth } from '../auth.jsx';
import ProductPicture from '../ProductPicture.jsx';

// The API decides what each role gets: active records for guests and customers,
// and for admins also the inactive ones, listed last.
function Shop() {
  const [categories, setCategories] = useState(null);
  // In the address, so that going back from a product keeps the filter
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  // Falls back to all products when the category doesn't exist for this role
  const requested = params.get('category') ?? '';
  const known = !categories || categories.some((category) => String(category.id) === requested);
  const categoryId = known ? requested : '';
  const chooseCategory = (id) => setParams(id ? { category: id } : {}, { replace: true });

  useEffect(() => {
    const controller = new AbortController();
    getAll('/api/categories', controller.signal)
      .then(setCategories)
      .catch((failure) => controller.signal.aborted || setError(failure.message));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setProducts(null);
    setError('');
    getAll(`/api/products${categoryId && `?category_id=${categoryId}`}`, controller.signal)
      .then(setProducts)
      .catch((failure) => controller.signal.aborted || setError(failure.message));
    return () => controller.abort();
  }, [categoryId]);

  return (
    <>
      <label className="filter">
        Category
        <select value={categoryId} onChange={(event) => chooseCategory(event.target.value)}>
          <option value="">All products</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {category.is_Active ? '' : ' (inactive)'}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!products && !error && <p>Loading…</p>}
      {products?.length === 0 && (
        <p>{categoryId ? 'No products in this category.' : 'No products yet.'}</p>
      )}
      {products?.length > 0 && (
        <ul className="products">
          {products.map((product) => {
            // Customers can't see a product in an inactive category either
            const inactive = !product.is_Active || !product.category_is_Active;
            const card = (
              <>
                <ProductPicture imageId={product.main_image_id} needsLogin={inactive} />
                <h2>{product.name}</h2>
              </>
            );
            return (
              <li key={product.id}>
                {inactive ? (
                  <div className="product" role="group" aria-disabled="true">
                    {card}
                    <span className="badge">
                      {product.is_Active ? 'Inactive category' : 'Inactive'}
                    </span>
                  </div>
                ) : (
                  <Link className="product" to={`/products/${product.id}`}>
                    {card}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  if (!user) return <p>Loading…</p>;
  // The key starts over after a login or logout, so no role sees another's list
  return <Shop key={user.role} />;
}
