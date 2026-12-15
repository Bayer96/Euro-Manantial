"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const destinations = [
  { name: "Estados Unidos", currency: "USD", image: "/images/travel/newyork.jpg", eyebrow: "USD · Estados Unidos", copy: "Dólares preparados para una ciudad que no espera." },
  { name: "España", currency: "EUR", image: "/images/travel/espana.jpg", eyebrow: "EUR · Eurozona", copy: "Euros disponibles para vivir España a tu ritmo." },
  { name: "México", currency: "MXN", image: "/images/travel/mexico.jpg", eyebrow: "MXN · México", copy: "Lleva el peso mexicano listo para cada parada." },
  { name: "Canadá", currency: "CAD", image: "/images/travel/canadá.jpg", eyebrow: "CAD · Canadá", copy: "Dólares canadienses para recorrer un nuevo horizonte." },
  { name: "Perú", currency: "SOL", image: "/images/travel/lima.jpg", eyebrow: "SOL · Perú", copy: "Soles peruanos para descubrir Lima y más allá." },
  { name: "Australia", currency: "AUD", image: "/images/travel/australia.jpg", eyebrow: "AUD · Australia", copy: "Dólares australianos para salir preparado." },
  { name: "Brasil", currency: "BRL", image: "/images/travel/rio.jpg", eyebrow: "BRL · Brasil", copy: "Reales brasileños para descubrir Río con libertad." },
  { name: "Reino Unido", currency: "GBP", image: "/images/travel/london.jpg", eyebrow: "GBP · Reino Unido", copy: "Libras esterlinas para una escapada sin sobresaltos." },
  { name: "República Dominicana", currency: "DOP", image: "/images/travel/republica.jpg", eyebrow: "DOP · Caribe", copy: "Pesos dominicanos para disfrutar el Caribe." },
  { name: "Chile", currency: "CLP", image: "/images/travel/chile.jpg", eyebrow: "CLP · Chile", copy: "Pesos chilenos preparados para tu próximo recorrido." },
  { name: "Suiza", currency: "CHF", image: "/images/travel/suiza.jpg", eyebrow: "CHF · Suiza", copy: "Francos suizos para viajar con precisión y calma." },
  { name: "Argentina", currency: "ARS", image: "/images/travel/argentina.jpg", eyebrow: "ARS · Argentina", copy: "Pesos argentinos para recorrer ciudades y paisajes." },
];

export function TravelCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);

  const move = (direction: number) => {
    setActive((current) => (current + direction + destinations.length) % destinations.length);
  };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % destinations.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const destination = destinations[active];

  return (
    <section className="travel-section" id="viajes" aria-labelledby="travel-title">
      <div className="travel-heading" data-reveal>
        <div>
          <span className="module-index">03 / VIAJA PREPARADO</span>
          <h2 id="travel-title">Tu próximo destino empieza aquí</h2>
        </div>
        <p>Divisas para salir con tranquilidad, confirmar disponibilidad y disfrutar el viaje.</p>
      </div>

      <div
        className="travel-stage"
        data-reveal
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const distance = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(distance) > 48) move(distance < 0 ? 1 : -1);
          touchStart.current = null;
        }}
      >
        <div className="travel-image">
          {destinations.map((item, index) => (
            <Image
              key={item.name}
              src={item.image}
              alt={item.name}
              fill
              sizes="(max-width: 760px) 100vw, 78vw"
              priority={index === 0}
              className={index === active ? "is-active" : ""}
            />
          ))}
          <div className="travel-scrim" />
          <div className="travel-copy">
            <span>{destination.eyebrow}</span>
            <h3>{destination.name}</h3>
            <p>{destination.copy}</p>
            <button type="button" onClick={() => {
              const currencySelect = document.querySelector<HTMLSelectElement>("#quote-currency");
              if (destination.currency !== "JPY" && currencySelect) {
                currencySelect.value = destination.currency;
                currencySelect.dispatchEvent(new Event("change", { bubbles: true }));
              }
              document.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
              Cotizar {destination.currency}
            </button>
          </div>
        </div>

        <div className="travel-controls">
          <button type="button" className="travel-arrow" onClick={() => move(-1)} aria-label="Destino anterior">←</button>
          <div className="travel-dots" role="tablist" aria-label="Destinos">
            {destinations.map((item, index) => (
              <button
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={`Mostrar ${item.name}`}
                className={index === active ? "is-active" : ""}
                key={item.name}
                onClick={() => setActive(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <button type="button" className="travel-arrow" onClick={() => move(1)} aria-label="Destino siguiente">→</button>
        </div>
      </div>
    </section>
  );
}
