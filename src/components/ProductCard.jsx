import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { addToCart } from "../features/cart/cartSlice";
import { formatPrice, formatStars } from "../lib/formatters";

export default function ProductCard({ onAddToCart, product }) {
  const dispatch = useDispatch();
  const addHandler = onAddToCart
    ? () => onAddToCart(product)
    : () => dispatch(addToCart({ product }));

  return (
    <article className="product-card">
      <Link className="product-link" to={`/products/${product.id}`}>
        <div className="product-image-wrap" style={{ backgroundColor: product.tint }}>
          <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
        </div>
        <span className="product-badge">{product.badge}</span>
        <h3>{product.name}</h3>
        <p className="product-summary">{product.summary}</p>
      </Link>

      <div className="product-meta">
        <div className="rating-row">
          <strong>{formatStars(product.rating)}</strong>
          <span>{product.rating}/5</span>
        </div>
        <div className="price-row">
          <strong>{formatPrice(product.price)}</strong>
          <span>{formatPrice(product.originalPrice)}</span>
        </div>
      </div>

      <button
        className="add-cart-button"
        type="button"
        onClick={addHandler}
      >
        Add to cart
      </button>
    </article>
  );
}
