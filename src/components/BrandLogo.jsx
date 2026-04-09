import { Link } from "react-router-dom";

export default function BrandLogo() {
  return (
    <Link className="brand-lockup" to="/" aria-label="SwiftCart home">
      <div className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 72 72" role="presentation">
          <rect x="6" y="8" width="60" height="48" rx="14" />
          <path d="M18 49c8 6 27 6 36-3" />
          <path d="M49 44l7 1-4 6" />
        </svg>
      </div>
      <div className="brand-copy">
        <strong>swiftcart</strong>
        <span>.in</span>
      </div>
    </Link>
  );
}
