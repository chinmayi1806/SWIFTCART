import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import CartIcon from "./CartIcon";
import { selectCartCount, openCart } from "../features/cart/cartSlice";
import {
  selectCatalogView,
  setCategory,
  setSearchQuery,
} from "../features/catalog/catalogSlice";

function LocationPin() {
  return (
    <svg
      aria-hidden="true"
      className="location-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s6-5.2 6-11a6 6 0 1 0-12 0c0 5.8 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

const languages = ["EN", "HI", "KN", "TA", "TE"];

export default function Header({
  authState,
  language,
  locationState,
  onAccountOpen,
  onLanguageChange,
  onLocationRequest,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const cartCount = useSelector(selectCartCount);
  const { categories, searchQuery, selectedCategory } = useSelector(selectCatalogView);

  function handleCategoryChange(nextCategory) {
    dispatch(setCategory(nextCategory));
    if (routeLocation.pathname !== "/") {
      navigate("/");
    }
  }

  function handleSearchChange(value) {
    dispatch(setSearchQuery(value));
    if (routeLocation.pathname !== "/") {
      navigate("/");
    }
  }

  return (
    <header className="header-shell">
      <div className="top-navbar">
        <BrandLogo />
        <form
          className="search-shell compact"
          onSubmit={(event) => {
            event.preventDefault();
            navigate("/");
            window.requestAnimationFrame(() => {
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
          }}
        >
          <label className="search-category">
            <span className="sr-only">Choose category</span>
            <select
              value={selectedCategory}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="search-input">
            <span className="sr-only">Search products</span>
            <input
              type="search"
              placeholder="Search SwiftCart.in"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
            />
          </label>

          <button className="search-submit" type="submit" aria-label="Search products">
            <SearchIcon />
          </button>
        </form>

        <div className="header-actions inline">
          <label className="header-pill compact language-pill">
            <small>Language</small>
            <select value={language} onChange={(event) => onLanguageChange(event.target.value)}>
              {languages.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button className="location-badge compact" type="button" onClick={onLocationRequest}>
            <LocationPin />
            <div>
              <small>
                {locationState.status === "loading"
                  ? "Finding location"
                  : "Delivering to"}
              </small>
              <strong>{locationState.deliveryLabel}</strong>
            </div>
          </button>

          <button className="header-pill" type="button" onClick={onAccountOpen}>
            <small>
              {authState.isAuthenticated ? `Hello, ${authState.displayName}` : "Hello, sign in"}
            </small>
            <strong>{authState.isAuthenticated ? "Your account" : "Account & Lists"}</strong>
          </button>

          <button className="cart-pill" type="button" onClick={() => dispatch(openCart())}>
            <span className="cart-count">{cartCount}</span>
            <CartIcon />
            <strong>Cart</strong>
          </button>
        </div>
      </div>

      <div className="lower-navbar">
        <div className="lower-nav-scroll">
          <button
            type="button"
            className={selectedCategory === "All" ? "nav-chip active" : "nav-chip"}
            onClick={() => handleCategoryChange("All")}
          >
            All
          </button>
          {categories
            .filter((category) => category !== "All")
            .map((category) => (
              <button
                key={category}
                type="button"
                className={selectedCategory === category ? "nav-chip active" : "nav-chip"}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
        </div>
        <div className="lower-nav-offer">
          Launch Offers
          <span>Moving deals, fast dispatch, and live location delivery updates</span>
        </div>
      </div>
    </header>
  );
}
