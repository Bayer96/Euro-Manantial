"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { CurrencyCode } from "@/features/quote/rates";
import { getAvailabilityUrl } from "@/config/site";
import { DestinationMap } from "./DestinationMap";

const destinations: { name: string; currency: CurrencyCode; image: string; eyebrow: string; copy: string; position: string }[] = [
  { name: "Estados Unidos", currency: "USD", image: "/images/official/new-york.jpg", eyebrow: "USD · Estados Unidos", copy: "Dólares para preparar una ciudad que no espera.", position: "center" },
  { name: "España", currency: "EUR", image: "/images/official/spain.jpg", eyebrow: "EUR · Eurozona", copy: "Euros para vivir España a tu ritmo.", position: "center" },
  { name: "México", currency: "MXN", image: "/images/official/mexico.jpg", eyebrow: "MXN · México", copy: "Pesos mexicanos para cada parada.", position: "center" },
  { name: "Canadá", currency: "CAD", image: "/images/official/canada.jpg", eyebrow: "CAD · Canadá", copy: "Dólares canadienses para recorrer un nuevo horizonte.", position: "center" },
  { name: "Perú", currency: "PEN", image: "/images/official/peru.jpg", eyebrow: "PEN · Perú", copy: "Soles peruanos para descubrir Lima y más allá.", position: "center" },
  { name: "Australia", currency: "AUD", image: "/images/official/australia.webp", eyebrow: "AUD · Australia", copy: "Dólares australianos para salir preparado.", position: "center" },
  { name: "Brasil", currency: "BRL", image: "/images/official/rio.jpg", eyebrow: "BRL · Brasil", copy: "Reales brasileños para descubrir Río con libertad.", position: "center" },
  { name: "Reino Unido", currency: "GBP", image: "/images/official/inglaterra.webp", eyebrow: "GBP · Reino Unido", copy: "Libras esterlinas para una escapada sin sobresaltos.", position: "center" },
  { name: "República Dominicana", currency: "DOP", image: "/images/travel/republica.jpg", eyebrow: "DOP · Caribe", copy: "Pesos dominicanos para disfrutar el Caribe.", position: "center" },
  { name: "Chile", currency: "CLP", image: "/images/travel/chile.jpg", eyebrow: "CLP · Chile", copy: "Pesos chilenos para tu próximo recorrido.", position: "center" },
  { name: "Suiza", currency: "CHF", image: "/images/travel/suiza.jpg", eyebrow: "CHF · Suiza", copy: "Francos suizos para viajar con precisión y calma.", position: "center" },
  { name: "Argentina", currency: "ARS", image: "/images/travel/argentina.jpg", eyebrow: "ARS · Argentina", copy: "Pesos argentinos para recorrer ciudades y paisajes.", position: "center" },
];

interface TravelCarouselProps {
  currency: CurrencyCode;
  onQuoteCurrency: (currency: CurrencyCode) => void;
  onSelectCurrency: (currency: CurrencyCode) => void;
}

export function TravelCarousel({ currency, onQuoteCurrency, onSelectCurrency }: TravelCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", loop: false });
  const [selected, setSelected] = useState(0);

  const selectDestination = useCallback((index: number) => {
    setSelected(index);
    emblaApi?.scrollTo(index);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    const index = destinations.findIndex((destination) => destination.currency === currency);
    if (index >= 0) emblaApi?.scrollTo(index);
  }, [currency, emblaApi]);

  const move = (direction: number) => {
    if (direction < 0) emblaApi?.scrollPrev();
    else emblaApi?.scrollNext();
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % destinations.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + destinations.length) % destinations.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = destinations.length - 1;
    else return;
    event.preventDefault();
    selectDestination(next);
    document.querySelector<HTMLButtonElement>(`#destination-tab-${next}`)?.focus();
  };

  return (
    <section className="travel-section" id="viajes" aria-labelledby="travel-title">
      <div className="travel-heading" data-reveal>
        <div>
          <span className="module-index">VIAJA PREPARADO</span>
          <h2 id="travel-title">Tu próximo destino empieza aquí</h2>
        </div>
        <p>Elige una moneda y consulta la disponibilidad antes de tu visita.</p>
      </div>

      <DestinationMap currency={currency} onSelectCurrency={onSelectCurrency} />

      <div className="travel-carousel" aria-label="Destinos y divisas">
        <div className="embla" ref={emblaRef} data-ready={emblaApi ? "true" : "false"}>
          <div className="embla__container">
            {destinations.map((destination, index) => (
              <article id={`destination-slide-${index}`} className={`embla__slide${index === selected ? " is-active" : ""}`} key={destination.currency} aria-hidden={index === selected ? undefined : true}>
                <div className="travel-photo">
                  <Image
                    src={destination.image}
                    alt={destination.name}
                    width={1600}
                    height={900}
                    sizes="(max-width: 760px) 88vw, 72vw"
                    loading={index === 0 ? "eager" : "lazy"}
                    style={{ objectPosition: destination.position }}
                  />
                  <div className="travel-scrim" />
                  <div className="travel-copy">
                    <span>{destination.eyebrow}</span>
                    <h3>{destination.name}</h3>
                    <p>{destination.copy}</p>
                    <div className="travel-actions">
                      <button type="button" onClick={() => onQuoteCurrency(destination.currency)}>
                        Cotizar {destination.currency}
                      </button>
                      <a href={getAvailabilityUrl(destination.currency)} target="_blank" rel="noreferrer">
                        Consulta disponibilidad
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="travel-controls">
          <button type="button" className="travel-arrow" onClick={() => move(-1)} aria-label="Destino anterior">←</button>
          <span className="travel-counter" aria-live="polite">{String(selected + 1).padStart(2, "0")} / {String(destinations.length).padStart(2, "0")}</span>
          <div className="travel-dots" role="tablist" aria-label="Seleccionar destino">
            {destinations.map((destination, index) => (
              <button
                type="button"
                role="tab"
                id={`destination-tab-${index}`}
                aria-controls={`destination-slide-${index}`}
                aria-selected={index === selected}
                tabIndex={index === selected ? 0 : -1}
                aria-label={`Mostrar ${destination.name}`}
                className={index === selected ? "is-active" : ""}
                key={destination.currency}
                onClick={() => selectDestination(index)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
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
