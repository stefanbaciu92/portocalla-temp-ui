import { useEffect, useState } from 'react';
import { api } from './api.js';

// Shows a file that was just chosen, or an image that the API has stored. Unlike
// a plain <img>, it can also show an admin the images of inactive products.
export default function Preview({ id, file, alt }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    const show = (blob) => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    };
    if (file) show(file);
    else {
      api
        .getFile(`/api/images/${id}`, controller.signal)
        .then(show)
        .catch(() => controller.signal.aborted || setFailed(true));
    }
    return () => {
      controller.abort();
      URL.revokeObjectURL(objectUrl);
    };
  }, [file, id]);

  if (failed) return 'Could not load';
  return url && <img src={url} alt={alt} draggable={false} />;
}
