import { useEffect, useState } from "react";

export default function HeroCarousel({ slides, promoCards, movingAds, onPromoSelect }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 4200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [slides.length]);

  const activeSlide = slides[activeIndex];

  return (
    <section className="hero-wrapper">
      <div
        className="hero-stage"
        style={{
          "--hero-accent": activeSlide.accent,
          backgroundImage: `linear-gradient(90deg, rgba(247,248,250,0.95) 0%, rgba(247,248,250,0.82) 40%, rgba(247,248,250,0.2) 100%), url(${activeSlide.image})`,
        }}
      >
        <div className="hero-copy">
          <p className="hero-eyebrow">{activeSlide.eyebrow}</p>
          <h1>{activeSlide.title}</h1>
          <p>{activeSlide.subtitle}</p>
        </div>

      </div>

      <div className="promo-grid">
        {promoCards.map((card) => (
          <article className="promo-card" key={card.id}>
            <div
              className="promo-image"
              style={{ backgroundImage: `url(${card.image})` }}
              aria-hidden="true"
            />
            <div className="promo-copy">
              <h2>{card.title}</h2>
              <p>{card.subtitle}</p>
              <button className="promo-link" type="button" onClick={() => onPromoSelect(card.category)}>
                {card.linkText}
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="deal-marquee" aria-label="Moving promotional announcements">
        <div className="deal-track">
          {[...movingAds, ...movingAds].map((ad, index) => (
            <div className="deal-pill" key={`${ad}-${index}`}>
              {ad}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
