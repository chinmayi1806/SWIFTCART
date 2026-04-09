import { useDispatch, useSelector } from "react-redux";
import {
  closeCart,
  removeFromCart,
  selectCart,
  selectCartTotal,
  updateCartQuantity,
} from "../features/cart/cartSlice";
import { formatPrice } from "../lib/formatters";

export default function CartDrawer({ onCheckout, onRemoveItem, onUpdateQuantity }) {
  const dispatch = useDispatch();
  const { isOpen, items } = useSelector(selectCart);
  const subtotal = useSelector(selectCartTotal);
  const deliveryFee = items.length === 0 ? 0 : 99;
  const grandTotal = subtotal + deliveryFee;

  return (
    <>
      <button
        type="button"
        className={isOpen ? "drawer-backdrop visible" : "drawer-backdrop"}
        aria-label="Close cart"
        onClick={() => dispatch(closeCart())}
      />

      <aside className={isOpen ? "cart-drawer open" : "cart-drawer"} aria-label="Cart drawer">
        <div className="drawer-header">
          <div>
            <small>Your basket</small>
            <h2>Cart summary</h2>
          </div>
          <button type="button" className="drawer-close" onClick={() => dispatch(closeCart())}>
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <h3>Your cart is empty</h3>
            <p>Add products from the home page or a product detail page to see them here.</p>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {items.map((item) => (
                <article className="drawer-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div className="drawer-item-copy">
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                    <p>{formatPrice(item.price)}</p>
                    <div className="quantity-row">
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(
                            updateCartQuantity({
                              productId: item.id,
                              quantity: item.quantity - 1,
                            }),
                          );
                          onUpdateQuantity?.(item.id, item.quantity - 1);
                        }}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(
                            updateCartQuantity({
                              productId: item.id,
                              quantity: item.quantity + 1,
                            }),
                          );
                          onUpdateQuantity?.(item.id, item.quantity + 1);
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() => {
                      dispatch(removeFromCart(item.id));
                      onRemoveItem?.(item.id);
                    }}
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>

            <div className="drawer-footer">
              <div className="subtotal-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="subtotal-row muted">
                <span>Delivery</span>
                <strong>{formatPrice(deliveryFee)}</strong>
              </div>
              <div className="subtotal-row total-row">
                <span>Total</span>
                <strong>{formatPrice(grandTotal)}</strong>
              </div>
              <p>Review your order summary and continue to payment when you are ready.</p>
              <button className="auth-submit" type="button" onClick={() => onCheckout(items)}>
                Proceed to payment
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
