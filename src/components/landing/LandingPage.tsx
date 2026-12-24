"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { QuoteCard } from "./QuoteCard";
import { TravelCarousel } from "./TravelCarousel";
import { createDemoRateProvider, createLiveRateProvider, CurrencyCode, DEMO_CURRENCIES, QuoteMode } from "@/features/quote/rates";
import { useLiveRates } from "@/features/quote/use-live-rates";
import { getAvailabilityUrl, siteConfig } from "@/config/site";
import { HeroMediaCarousel } from "./HeroMediaCarousel";

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [mode, setMode] = useState<QuoteMode>("buy");
  const [amount, setAmount] = useState("");
  const liveRates = useLiveRates();
  const rateProvider = useMemo(
    () => liveRates.snapshot
      ? createLiveRateProvider(liveRates.snapshot)
      : createDemoRateProvider(),
    [liveRates.snapshot],
  );
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) window.requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ block: "start" }));

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty("--page-progress", `${max > 0 ? y / max : 0}`);
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((element) => {
          const rect = element.getBoundingClientRect();
          const offset = (rect.top - window.innerHeight * 0.5) * -0.035;
          element.style.setProperty("--parallax", `${Math.max(-18, Math.min(18, offset))}px`);
        });
        frame = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".main-nav a"));
    const sections = navLinks
      .map((link) => document.querySelector(link.hash))
      .filter((section): section is HTMLElement => Boolean(section));
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        navLinks.forEach((link) => {
          const active = link.hash === `#${visible.target.id}`;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
        document.querySelectorAll<HTMLAnchorElement>(".section-rail a").forEach((link) => {
          link.classList.toggle("is-active", link.hash === `#${visible.target.id}`);
        });
      },
      { threshold: [0.25, 0.45, 0.65], rootMargin: "-18% 0px -55% 0px" },
    );
    sections.forEach((section) => navObserver.observe(section));

    return () => {
      navObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const selectCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    document.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const quoteCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    window.requestAnimationFrame(() => {
      document.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.requestAnimationFrame(() => document.querySelector<HTMLInputElement>("#quote-amount")?.focus());
    });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <aside className="section-rail" aria-label="Navegación lateral">
        <a href="#inicio" aria-label="Inicio"><span /></a>
        <a href="#divisas" aria-label="Divisas"><span /></a>
        <a href="#viajes" aria-label="Viajes"><span /></a>
        <a href="#como-funciona" aria-label="Cómo funciona"><span /></a>
        <a href="#como-llegar" aria-label="Cómo llegar"><span /></a>
        <a href="#preguntas" aria-label="Preguntas frecuentes"><span /></a>
      </aside>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Euro Manantial, inicio">
          <Image src="/brand/logo-official.png" alt="Euro Manantial" width={172} height={44} />
        </a>
        <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}>
          <span className="sr-only">Abrir menú</span>
          <span /><span /><span />
        </button>
        <nav id="main-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Secciones principales">
          <a href="#cotizar" onClick={closeMenu}>Cotizar</a>
          <a href="#divisas" onClick={closeMenu}>Divisas</a>
          <a href="#viajes" onClick={closeMenu}>Viajes</a>
          <a href="#como-llegar" onClick={closeMenu}>Cómo llegar</a>
          <a href="#preguntas" onClick={closeMenu}>Preguntas frecuentes</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <HeroMediaCarousel />
          <div className="hero-grid">
            <div className="hero-copy" data-reveal>
              <span className="hero-index">CAMBIO LOCAL</span>
              <h1 id="hero-title">Cambio de divisas en Unicentro Medellín</h1>
              <p>Una cotización clara antes de cruzar la puerta.</p>
            </div>
            <div className="hero-quote" data-reveal>
              <QuoteCard
                currency={currency}
                mode={mode}
                amount={amount}
                snapshot={liveRates.snapshot}
                onCurrencyChange={setCurrency}
                onModeChange={setMode}
                onAmountChange={setAmount}
              />
            </div>
            <div className="hero-location">
              <span>Unicentro Medellín · Segundo piso · Local 320</span>
              <a href={getAvailabilityUrl(currency)}>Consultar disponibilidad · {currency}</a>
            </div>
          </div>
          <div className="hero-bottom" aria-hidden="true">
            <span>MED · 6°14′N</span>
            <span className="hero-line" />
            <span>LOCAL 320</span>
          </div>
        </section>

        <section className="rates-section" id="divisas" aria-labelledby="rates-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal>
              <div>
                <span className="module-index">TASAS</span>
                <h2 id="rates-title">Mesa de cambio</h2>
              </div>
              <p className={`demo-badge${liveRates.status === "live" ? " is-live" : ""}`} aria-live="polite">
                {liveRates.status === "loading"
                  ? "Actualizando tasas..."
                  : liveRates.status === "live"
                    ? "Tasas globales · Wilkinsonpc"
                    : "Tasas de demostración"}
              </p>
            </div>
            <div className="rates-table" role="table" aria-label={liveRates.status === "live" ? "Tasas globales de Wilkinsonpc" : "Tasas de demostración"} data-reveal>
              <div className="rates-row rates-header" role="row">
                <span role="columnheader">Divisa</span>
                <span role="columnheader">Si compras la divisa</span>
                <span role="columnheader">Si vendes la divisa</span>
              </div>
              {DEMO_CURRENCIES.map((item) => {
                const rate = rateProvider.getRate(item.code);
                const updated = rate.updatedAt
                  ? new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(rate.updatedAt))
                  : "—";
                const format = (value: bigint | null) => value === null
                  ? "—"
                  : (Number(value) / 100).toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });
                return (
                  <button className={`rates-row${currency === item.code ? " is-selected" : ""}`} role="row" type="button" key={item.code} onClick={() => selectCurrency(item.code)} aria-label={`Elegir ${item.name}`}>
                    <span role="cell"><b>{item.code}</b><small>{item.name}</small><small>Actualización: {updated} · Bogotá</small></span>
                    <span role="cell">{format(rate.sellCents)} <small>COP por {item.code}</small></span>
                    <span role="cell">{format(rate.buyCents)} <small>COP por {item.code}</small></span>
                  </button>
                );
              })}
            </div>
            <p className="update-time">
              {liveRates.status === "live"
                ? <>Fuente: <a href={liveRates.snapshot?.sourceUrl} target="_blank" rel="noreferrer">Wilkinsonpc · actualización cada minuto</a></>
                : liveRates.status === "loading"
                  ? "Actualizando fuente global..."
                  : <>Fuente global no disponible. {liveRates.error ?? "Se muestra una tasa demostrativa."}</>}
            </p>
          </div>
        </section>

        <TravelCarousel currency={currency} onQuoteCurrency={quoteCurrency} />

        <section className="steps-section" id="como-funciona" aria-labelledby="steps-title">
          <div className="section-wrap">
            <span className="module-index" data-reveal>EL RECORRIDO</span>
            <h2 id="steps-title" data-reveal>Tres pasos, sin sorpresas</h2>
            <ol className="steps-grid">
              <li data-reveal><h3>Cotiza</h3><p>Elige la moneda y compara entrega y recepción.</p></li>
              <li data-reveal><h3>Confirma disponibilidad</h3><p>Un asesor valida la operación antes de tu visita.</p></li>
              <li data-reveal><h3>Visita el local</h3><p>Encuéntranos en Unicentro Medellín, segundo piso.</p></li>
            </ol>
          </div>
        </section>

        <section className="location-section" id="como-llegar" aria-labelledby="location-title">
          <div className="location-grid">
            <div className="location-photo" data-parallax>
              <Image
                src="/images/official/local.jpeg"
                alt="Foto oficial del local Euro Manantial en Centro Comercial Unicentro"
                fill
                sizes="(max-width:760px) 100vw, 55vw"
              />
              <span className="location-floor-label">Segundo piso · Local 320</span>
            </div>
            <div className="location-copy" data-reveal>
              <span className="module-index">LA DIRECCIÓN</span>
              <h2 id="location-title">Unicentro Medellín</h2>
              <p className="location-floor">Segundo piso · Local 320</p>
              <p>{siteConfig.address}</p>
              <dl>
                <div><dt>Teléfono</dt><dd>{siteConfig.phone}</dd></div>
                <div><dt>WhatsApp</dt><dd>{siteConfig.mobile}</dd></div>
              </dl>
              <div className="location-actions">
                <a className="button button--gold" href={siteConfig.maps} target="_blank" rel="noreferrer">Cómo llegar</a>
                <a className="button button--outline" href={getAvailabilityUrl(currency)} target="_blank" rel="noreferrer">Consultar disponibilidad</a>
              </div>
            </div>
          </div>
        </section>

        <section className="faq-section" id="preguntas" aria-labelledby="faq-title">
          <div className="section-wrap faq-grid">
            <div data-reveal>
              <span className="module-index">ACLARACIONES</span>
              <h2 id="faq-title">Antes de tu visita</h2>
            </div>
            <div className="faq-list" data-reveal>
              {[
                ["¿Cómo sé cuánto voy a recibir?", "Usa el cotizador para estimar la operación con la tasa demostrativa. El asesor confirma disponibilidad antes de la visita."],
                ["¿Puedo comprar o vender divisas?", "Sí. Cambia entre “Quiero comprar” y “Quiero vender”; el cálculo usa el sentido adecuado de la mesa."],
                ["¿Dónde queda Euro Manantial?", "Estamos en Unicentro Medellín, segundo piso, local 320."],
                ["¿Qué datos necesito llevar?", "Si eres colombiano: cédula o tarjeta de identidad. Si eres extranjero: pasaporte, cédula de extranjería, DNI para países del pacto andino y Mercosur, o PEP para venezolanos."],
                ["¿Qué límites y reglas aplican?", "La cantidad máxima depende de la existencia y disponibilidad. Toda operación exige una declaración firmada y no se puede cambiar divisas a nombre de otra persona."],
              ].map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" aria-labelledby="closing-title">
          <div className="section-wrap closing-grid">
            <div data-reveal>
              <span className="module-index">CONCLUYE AQUÍ</span>
              <h2 id="closing-title">Cotiza antes de venir</h2>
            </div>
            <a className="button button--gold" href="#cotizar">Ir al cotizador</a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <Image src="/brand/logo-official.png" alt="" width={170} height={44} />
        <div>
          <p>Euro Manantial · Centro Comercial Unicentro</p>
          <p>{siteConfig.legalNotice}</p>
          <Image src="/images/official/vigilado.png" alt="Vigilado por la DIAN y el Banco de la República" width={140} height={20} />
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <div className="footer-social">
            <a href={siteConfig.facebook} target="_blank" rel="noreferrer">Facebook</a>
            <a href={siteConfig.instagram} target="_blank" rel="noreferrer">Instagram</a>
          </div>
        </div>
      </footer>
    </>
  );
}
