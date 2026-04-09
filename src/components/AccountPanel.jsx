import { formatPrice } from "../lib/formatters";

export default function AccountPanel({
  authState,
  isOpen,
  onClose,
  onOpenAuth,
  onSignOut,
  orders,
  ordersStatus,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      <button className="modal-backdrop" type="button" aria-label="Close account panel" onClick={onClose} />
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <div className="account-panel">
          <button className="auth-close" type="button" onClick={onClose} aria-label="Close">
            x
          </button>
          <p className="auth-kicker">Your account</p>
          <h2 id="account-title">
            {authState.isAuthenticated ? `Hello, ${authState.displayName}` : "Welcome to SwiftCart"}
          </h2>

          {!authState.isAuthenticated ? (
            <div className="detail-panel account-empty">
              <p>Sign in to view orders, save your cart, and continue checkout faster.</p>
              <button className="auth-submit" type="button" onClick={onOpenAuth}>
                Sign in
              </button>
            </div>
          ) : (
            <>
              <div className="account-actions">
                <div className="account-chip">
                  <small>Email</small>
                  <strong>{authState.email}</strong>
                </div>
                <button className="buy-now-button" type="button" onClick={onSignOut}>
                  Sign out
                </button>
              </div>

              <div className="detail-panel">
                <h2>Recent orders</h2>
                {ordersStatus === "loading" ? <p>Loading your order history...</p> : null}
                {ordersStatus !== "loading" && orders.length === 0 ? (
                  <p>No orders yet. Your placed orders will show up here.</p>
                ) : null}
                <div className="order-history">
                  {orders.map((order) => (
                    <article className="order-card" key={order.id}>
                      <div className="order-card-head">
                        <div>
                          <small>Order #{order.id}</small>
                          <strong>{order.status}</strong>
                        </div>
                        <strong>{formatPrice(order.total_amount)}</strong>
                      </div>
                      <p>{order.payment_method}</p>
                      <div className="order-items">
                        {order.items.map((item) => (
                          <span key={item.id}>
                            {item.product_title} x {item.quantity}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
