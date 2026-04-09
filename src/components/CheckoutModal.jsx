import { useState } from "react";
import { formatPrice } from "../lib/formatters";

export default function CheckoutModal({ addresses, isOpen, items, onClose, onConfirm, onSaveAddress }) {
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [addressForm, setAddressForm] = useState({
    full_name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal_code: "",
    is_default: true,
  });

  if (!isOpen) {
    return null;
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const defaultAddress = addresses.find((entry) => entry.is_default) || addresses[0];
  const addressId = selectedAddressId || defaultAddress?.id || "";

  return (
    <>
      <button className="modal-backdrop" type="button" aria-label="Close checkout" onClick={onClose} />
      <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <div className="checkout-panel">
          <button className="auth-close" type="button" onClick={onClose} aria-label="Close">
            x
          </button>
          <p className="auth-kicker">Payment</p>
          <h2 id="checkout-title">Choose payment method</h2>
          <div className="checkout-items">
            {items.map((item) => (
              <article className="checkout-item" key={`${item.id}-${item.quantity}`}>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    Qty {item.quantity} x {formatPrice(item.price)}
                  </p>
                </div>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </article>
            ))}
          </div>
          <div className="checkout-methods">
            <label className="checkout-method">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "UPI"}
                onChange={() => setPaymentMethod("UPI")}
              />
              <span>UPI</span>
            </label>
            <label className="checkout-method">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "Card"}
                onChange={() => setPaymentMethod("Card")}
              />
              <span>Credit / Debit Card</span>
            </label>
            <label className="checkout-method">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              <span>Cash on Delivery</span>
            </label>
          </div>
          <div className="detail-panel checkout-address">
            <h2>Delivery address</h2>
            {addresses.length ? (
              <div className="checkout-address-list">
                {addresses.map((address) => (
                  <label className="checkout-method" key={address.id}>
                    <input
                      type="radio"
                      name="address"
                      checked={String(addressId) === String(address.id)}
                      onChange={() => setSelectedAddressId(String(address.id))}
                    />
                    <span>
                      {address.full_name}, {address.line1}, {address.city}, {address.state} {address.postal_code}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p>Add an address below to continue with checkout.</p>
            )}
            <div className="checkout-address-form">
              <input
                placeholder="Full name"
                value={addressForm.full_name}
                onChange={(event) => setAddressForm((current) => ({ ...current, full_name: event.target.value }))}
              />
              <input
                placeholder="Phone"
                value={addressForm.phone}
                onChange={(event) => setAddressForm((current) => ({ ...current, phone: event.target.value }))}
              />
              <input
                placeholder="Address line 1"
                value={addressForm.line1}
                onChange={(event) => setAddressForm((current) => ({ ...current, line1: event.target.value }))}
              />
              <input
                placeholder="Address line 2"
                value={addressForm.line2}
                onChange={(event) => setAddressForm((current) => ({ ...current, line2: event.target.value }))}
              />
              <input
                placeholder="City"
                value={addressForm.city}
                onChange={(event) => setAddressForm((current) => ({ ...current, city: event.target.value }))}
              />
              <input
                placeholder="State"
                value={addressForm.state}
                onChange={(event) => setAddressForm((current) => ({ ...current, state: event.target.value }))}
              />
              <input
                placeholder="Postal code"
                value={addressForm.postal_code}
                onChange={(event) => setAddressForm((current) => ({ ...current, postal_code: event.target.value }))}
              />
              <button className="add-cart-button" type="button" onClick={async () => {
                const created = await onSaveAddress(addressForm);
                setSelectedAddressId(String(created.id));
                setAddressForm({
                  full_name: "",
                  phone: "",
                  line1: "",
                  line2: "",
                  city: "",
                  state: "",
                  postal_code: "",
                  is_default: false,
                });
              }}>
                Save address
              </button>
            </div>
          </div>
          <div className="checkout-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <button
            className="auth-submit"
            type="button"
            disabled={!addressId}
            onClick={() => onConfirm(paymentMethod, Number(addressId))}
          >
            Continue to payment
          </button>
        </div>
      </section>
    </>
  );
}
