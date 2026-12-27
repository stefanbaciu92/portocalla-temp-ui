import { Fragment, useEffect, useState } from 'react';
import { api, getPage } from '../api.js';
import ProductPicture from '../ProductPicture.jsx';
import { useSubmit } from '../useSubmit.js';

function OrderItems({ orderId, showPictures }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(`/api/orders/${orderId}`, controller.signal)
      .then((order) => setItems(order.items))
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [orderId]);

  if (error) return <p className="error">{error}</p>;
  if (!items) return <p>Loading…</p>;
  return (
    <ul className="order-items">
      {items.map((item) => (
        <li key={item.product_id}>
          {showPictures && (
            <div className="small-picture">
              <ProductPicture imageId={item.main_image_id} needsLogin />
            </div>
          )}
          {item.quantity} × {item.name}
        </li>
      ))}
    </ul>
  );
}

// The API returns a customer's own orders, and every order to an admin
export default function OrdersPage({ title, forAdmin = false }) {
  const [orders, setOrders] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [openId, setOpenId] = useState(null);
  const { busy, error, submit } = useSubmit();

  async function load(offset, signal) {
    const page = await getPage('/api/orders', offset, signal);
    setOrders((current) => {
      if (offset === 0) return page.rows;
      // An order placed in the meantime shifts the pages, so skip repeats
      const known = new Set(current.map((order) => order.id));
      return [...current, ...page.rows.filter((order) => !known.has(order.id))];
    });
    setHasMore(page.hasMore);
  }

  useEffect(() => {
    const controller = new AbortController();
    submit(() =>
      load(0, controller.signal).catch((failure) => {
        if (!controller.signal.aborted) throw failure;
      }),
    );
    return () => controller.abort();
  }, []);

  const columns = forAdmin ? 7 : 6;
  return (
    <section className="card">
      <h1>{title}</h1>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!orders && !error && <p>Loading…</p>}
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Status</th>
                {forAdmin && <th>Customer</th>}
                <th>Address</th>
                <th>Courier</th>
                <th>AWB</th>
                <th>Products</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <Fragment key={order.id}>
                  <tr>
                    <td>#{order.id}</td>
                    <td>
                      {order.status ?? '–'}{' '}
                      {order.is_Active === 0 && <span className="badge">Deleted</span>}
                    </td>
                    {forAdmin && (
                      <td>
                        {[order.first_name, order.last_name].filter(Boolean).join(' ') || '–'}{' '}
                        {!order.user_id && <span className="badge">Guest</span>}
                      </td>
                    )}
                    <td>{order.address ?? '–'}</td>
                    <td>{order.courier ?? '–'}</td>
                    <td>{order.awb ?? '–'}</td>
                    <td>
                      <button
                        type="button"
                        aria-expanded={openId === order.id}
                        onClick={() => setOpenId(openId === order.id ? null : order.id)}
                      >
                        {openId === order.id ? 'Hide' : 'Show'}
                      </button>
                    </td>
                  </tr>
                  {openId === order.id && (
                    <tr>
                      <td colSpan={columns}>
                        <OrderItems orderId={order.id} showPictures={forAdmin} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {hasMore && (
        <button type="button" disabled={busy} onClick={() => submit(() => load(orders.length))}>
          Load more
        </button>
      )}
    </section>
  );
}
