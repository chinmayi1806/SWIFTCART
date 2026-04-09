import { useDispatch, useSelector } from "react-redux";
import HeroCarousel from "../components/HeroCarousel";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import { selectCatalogView, setCategory } from "../features/catalog/catalogSlice";

export default function HomePage({ onAddToCart }) {
  const dispatch = useDispatch();
  const {
    currentPage,
    currentRangeEnd,
    currentRangeStart,
    error,
    heroSlides,
    movingAds,
    products,
    promoCards,
    selectedCategory,
    status,
    totalItems,
    totalPages,
  } = useSelector(selectCatalogView);

  function handlePromoSelect(category) {
    dispatch(setCategory(category));
    window.requestAnimationFrame(() => {
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <main className="page-shell">
      <HeroCarousel
        slides={heroSlides}
        promoCards={promoCards}
        movingAds={movingAds}
        onPromoSelect={handlePromoSelect}
      />

      <section className="catalog-section" id="catalog">
        <div className="catalog-topline">
          <div>
            <small>Home catalog</small>
            <h2>
              {selectedCategory === "All"
                ? "Trending products across every category"
                : `${selectedCategory} picks for your storefront`}
            </h2>
            {status === "succeeded" && totalItems === 0 ? (
              <p className="catalog-empty-copy">No products matched your search. Try a different keyword.</p>
            ) : null}
          </div>
          <p>
            Showing {currentRangeStart}-{currentRangeEnd} of {totalItems} products
          </p>
        </div>

        {status === "loading" ? <div className="detail-panel">Loading products...</div> : null}
        {status === "failed" ? <div className="detail-panel">{error || "Unable to load products."}</div> : null}

        {status !== "loading" ? (
          <div className="catalog-grid">
            {products.map((product) => (
              <ProductCard key={product.id} onAddToCart={onAddToCart} product={product} />
            ))}
          </div>
        ) : null}

        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </section>
    </main>
  );
}
