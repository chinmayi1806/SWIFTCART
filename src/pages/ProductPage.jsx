import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { selectCatalogState, selectProductDetails, submitReview } from "../features/catalog/catalogSlice";
import { formatPrice, formatStars } from "../lib/formatters";

export default function ProductPage({ onAddToCart, onBuyNow }) {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const catalogState = useSelector(selectCatalogState);
  const { product, relatedProducts } = useSelector((state) =>
    selectProductDetails(state, productId),
  );
  const [activeImage, setActiveImage] = useState(0);
  const [reviewForm, setReviewForm] = useState({ author: "", comment: "", rating: "5" });

  useEffect(() => {
    setActiveImage(0);
  }, [product]);

  const allReviews = useMemo(() => (product ? product.reviews : []), [product]);

  if (catalogState.status === "loading" && !product) {
    return (
      <main className="page-shell details-page">
        <section className="detail-panel">Loading product...</section>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="page-shell">
        <section className="not-found-panel">
          <h1>Product not found</h1>
          <p>The selected product could not be found in the local catalog.</p>
          <Link className="hero-cta" to="/">
            Return to home
          </Link>
        </section>
      </main>
    );
  }

  function handleReviewSubmit(event) {
    event.preventDefault();
    dispatch(
      submitReview({
        productId: product.id,
        review: {
          author: reviewForm.author.trim(),
          comment: reviewForm.comment.trim(),
          rating: Number(reviewForm.rating),
        },
      }),
    );
    setReviewForm({ author: "", comment: "", rating: "5" });
  }

  return (
    <main className="page-shell details-page">
      <p className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <strong>{product.name}</strong>
      </p>

      <section className="details-layout">
        <div className="details-media-panel">
          <div className="details-media" style={{ backgroundColor: product.tint }}>
            <img src={product.gallery[activeImage]} alt={`${product.name} view ${activeImage + 1}`} />
          </div>
          <div className="details-thumbs">
            {product.gallery.map((image, index) => (
              <button
                key={`${product.id}-thumb-${index}`}
                type="button"
                className={index === activeImage ? "details-thumb active" : "details-thumb"}
                onClick={() => setActiveImage(index)}
              >
                <img src={image} alt={`${product.name} angle ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="details-copy-panel">
          <span className="product-badge">{product.badge}</span>
          <h1>{product.name}</h1>
          <p className="details-subtitle">
            {product.brand} | {product.category}
          </p>
          <div className="rating-row detail-stars">
            <strong>{formatStars(product.rating)}</strong>
            <span>{product.rating}/5</span>
          </div>

          <div className="detail-price-row">
            <strong>{formatPrice(product.price)}</strong>
            <span>{formatPrice(product.originalPrice)}</span>
            <small>Save {product.discountPercent}%</small>
          </div>

          <p className="details-description">{product.description}</p>

          <div className="detail-panel">
            <h2>About this item</h2>
            <ul>
              {product.featureBullets.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="spec-grid">
            {product.specifications.map((spec) => (
              <article className="spec-card" key={spec.label}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </article>
            ))}
          </div>
        </div>

        <aside className="buy-box">
          <div className="buy-card">
            <strong className="buy-price">{formatPrice(product.price)}</strong>
            <p>{product.delivery}</p>
            <p>Sold by {product.seller}</p>
            <button className="add-cart-button large" type="button" onClick={() => onAddToCart(product)}>
              Add to cart
            </button>
            <button className="buy-now-button" type="button" onClick={() => onBuyNow(product)}>
              Buy now
            </button>
          </div>

          <div className="detail-panel">
            <h2>Offers and highlights</h2>
            <ul>
              {product.offers.map((offer) => (
                <li key={offer}>{offer}</li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <section className="reviews-section">
        <div className="catalog-topline">
          <div>
            <small>Customer feedback</small>
            <h2>Reviews</h2>
          </div>
        </div>
        <div className="reviews-layout">
          <form className="detail-panel review-form" onSubmit={handleReviewSubmit}>
            <h2>Add your review</h2>
            <label className="auth-field">
              <span>Name</span>
              <input
                type="text"
                value={reviewForm.author}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, author: event.target.value }))
                }
                required
              />
            </label>
            <label className="auth-field">
              <span>Rating</span>
              <select
                value={reviewForm.rating}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, rating: event.target.value }))
                }
              >
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
              </select>
            </label>
            <label className="auth-field">
              <span>Review</span>
              <textarea
                value={reviewForm.comment}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, comment: event.target.value }))
                }
                rows="4"
                required
              />
            </label>
            <button className="auth-submit" type="submit">
              Submit review
            </button>
          </form>

          <div className="review-list">
            {allReviews.map((review) => (
              <article className="detail-panel review-card" key={review.id}>
                <div className="review-head">
                  <strong>{review.author}</strong>
                  <span>{formatStars(review.rating)}</span>
                </div>
                <p>{review.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="related-section">
        <div className="catalog-topline">
          <div>
            <small>More from {product.category}</small>
            <h2>Related products</h2>
          </div>
        </div>
        <div className="catalog-grid">
          {relatedProducts.map((relatedProduct) => (
            <ProductCard key={relatedProduct.id} onAddToCart={onAddToCart} product={relatedProduct} />
          ))}
        </div>
      </section>
    </main>
  );
}
