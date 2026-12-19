"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";

const heroScenes = [
  { label: "Medellín", image: "/images/medellin-hero.webp", position: "center" },
  { label: "Estados Unidos", image: "/images/travel/newyork.jpg", position: "center" },
  { label: "España", image: "/images/travel/espana.jpg", position: "center" },
  { label: "México", image: "/images/travel/mexico.jpg", position: "center" },
  { label: "Canadá", image: "/images/travel/canadá.jpg", position: "center" },
  { label: "Perú", image: "/images/travel/lima.jpg", position: "center" },
  { label: "Australia", image: "/images/travel/australia.jpg", position: "center" },
  { label: "Brasil", image: "/images/travel/rio.jpg", position: "center" },
  { label: "Reino Unido", image: "/images/travel/london.jpg", position: "center" },
  { label: "República Dominicana", image: "/images/travel/republica.jpg", position: "center" },
  { label: "Chile", image: "/images/travel/chile.jpg", position: "center" },
  { label: "Suiza", image: "/images/travel/suiza.jpg", position: "center" },
  { label: "Argentina", image: "/images/travel/argentina.jpg", position: "center" },
];

export function HeroMediaCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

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
    if (!emblaApi || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), 6500);
    return () => window.clearInterval(timer);
  }, [emblaApi, paused]);

  return (
    <div
      className="hero-media"
      ref={emblaRef}
      aria-label="Escenas de Medellín y destinos"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-media-container">
        {heroScenes.map((scene, index) => (
          <div className={`hero-media-slide${index === selected ? " is-active" : ""}`} key={scene.label}>
            <Image
              src={scene.image}
              alt=""
              fill
              sizes="100vw"
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              style={{ objectPosition: scene.position }}
            />
          </div>
        ))}
      </div>
      <div className="hero-media-shade" />
      <div className="hero-media-controls">
        <button type="button" onClick={() => emblaApi?.scrollPrev()} aria-label="Escena anterior">←</button>
        <span aria-live="polite">{String(selected + 1).padStart(2, "0")} / {String(heroScenes.length).padStart(2, "0")}</span>
        <div role="tablist" aria-label="Seleccionar escena">
          {heroScenes.map((scene, index) => (
            <button
              type="button"
              role="tab"
              aria-label={`Mostrar ${scene.label}`}
              aria-selected={index === selected}
              tabIndex={index === selected ? 0 : -1}
              className={index === selected ? "is-active" : ""}
              key={scene.label}
              onClick={() => emblaApi?.scrollTo(index)}
            />
          ))}
        </div>
        <button type="button" onClick={() => emblaApi?.scrollNext()} aria-label="Escena siguiente">→</button>
      </div>
    </div>
  );
}
