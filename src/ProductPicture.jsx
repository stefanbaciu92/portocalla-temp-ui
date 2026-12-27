import { imageUrl } from './api.js';
import Preview from './Preview.jsx';

// A product's main image. Set needsLogin for products that only admins may see,
// because a plain <img> can't send the login token.
export default function ProductPicture({ imageId, needsLogin }) {
  if (!imageId) return <div className="no-image">No image</div>;
  if (needsLogin) return <Preview key={imageId} id={imageId} alt="" />;
  return <img src={imageUrl(imageId)} alt="" loading="lazy" />;
}
