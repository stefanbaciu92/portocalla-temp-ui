import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Preview from '../Preview.jsx';

// The browser does the sliding, so swiping works on a phone too
function Carousel({ images, name }) {
  const track = useRef(null);
  const [current, setCurrent] = useState(0);

  if (images.length === 0) return <div className="carousel no-image">No image</div>;

  const show = (index) =>
    track.current.scrollTo({ left: index * track.current.clientWidth, behavior: 'smooth' });
  const handleScroll = ({ currentTarget: { scrollLeft, clientWidth } }) =>
    setCurrent(Math.round(scrollLeft / clientWidth));

  return (
    <div className="carousel" role="group" aria-label="Product images">
      <ul ref={track} onScroll={handleScroll} tabIndex={0}>
        {images.map((image, index) => (
          <li key={image.id}>
            <Preview id={image.id} alt={`${name}, image ${index + 1} of ${images.length}`} />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <>
          <button
            type="button"
            className="arrow previous"
            aria-label="Previous image"
            disabled={current === 0}
            onClick={() => show(current - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="arrow next"
            aria-label="Next image"
            disabled={current === images.length - 1}
            onClick={() => show(current + 1)}
          >
            ›
          </button>
          <div className="dots">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={`Image ${index + 1}`}
                aria-current={index === current}
                onClick={() => show(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Product({ id }) {
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    const path = `/api/products/${encodeURIComponent(id)}`;
    Promise.all([api.get(path, controller.signal), api.get(`${path}/images`, controller.signal)])
      .then(([loaded, allImages]) => {
        setProduct(loaded);
        // Admins also get the images that were removed
        setImages(allImages.filter((image) => image.is_Active));
      })
      .catch((failure) => controller.signal.aborted || setError(failure.message));
    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }
  if (!product) return <p>Loading…</p>;
  return (
    <article className="product-page">
      <Carousel images={images} name={product.name} />
      <div>
        <h1>{product.name}</h1>
        <p className="price">{product.price.toFixed(2)}</p>
        {product.description && <p className="description">{product.description}</p>}
      </div>
    </article>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const { user } = useAuth();
  if (!user) return <p>Loading…</p>;
  // The key starts over for another product, and after a login or logout
  return <Product key={`${id}-${user.role}`} id={id} />;
}
