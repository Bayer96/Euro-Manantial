"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { QuoteCard } from "./QuoteCard";
import { TravelCarousel } from "./TravelCarousel";
import { createDemoRateProvider, createLiveRateProvider, CurrencyCode, DEMO_CURRENCIES, QuoteMode } from "@/features/quote/rates";
import { useLiveRates } from "@/features/quote/use-live-rates";
import { approvedResponses, getAvailabilityUrl, siteConfig } from "@/config/site";
import { HelpBubble } from "./HelpBubble";
import { HistoryPanel } from "./HistoryPanel";

const RibbonScene = dynamic(
  () => import("./RibbonScene").then((module) => module.RibbonScene),
  { ssr: false, loading: () => <div className="ribbon-scene ribbon-scene--loading" aria-hidden="true" /> },
);

function formatRate(value: bigint | null) {
  return value === null
    ? "—"
    : (Number(value) / 100).toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });
}

function formatTimestamp(value: string | null) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [hasChosenCurrency, setHasChosenCurrency] = useState(false);
  const [mode, setMode] = useState<QuoteMode>("buy");
  const [amount, setAmount] = useState("");
  const liveRates = useLiveRates();
  const rateProvider = useMemo(
    () => liveRates.snapshot
      ? createLiveRateProvider(liveRates.snapshot)
      : createDemoRateProvider(),
    [liveRates.snapshot],
  );
  const isLive = liveRates.status === "live";
  const qaMode = process.env.NEXT_PUBLIC_QA_MODE === "true";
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

  const changeCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    setHasChosenCurrency(true);
  };

  const selectCurrency = (code: CurrencyCode) => {
    changeCurrency(code);
    document.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const quoteCurrency = (code: CurrencyCode) => {
    changeCurrency(code);
    window.requestAnimationFrame(() => {
      document.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.requestAnimationFrame(() => document.querySelector<HTMLInputElement>("#quote-amount")?.focus());
    });
  };

  const closeMenu = () => setMenuOpen(false);
  const featuredCurrencies = DEMO_CURRENCIES.slice(0, 3);
  const remainingCurrencies = DEMO_CURRENCIES.slice(3);

  const renderRateRow = (item: (typeof DEMO_CURRENCIES)[number]) => {
    const rate = rateProvider.getRate(item.code);
    const status = rateProvider.getStatus(item.code);
    const statusLabel = status === "valid"
      ? "Dato vigente"
      : status === "stale"
        ? "Dato vencido"
        : "Dato ausente";
    return (
      <button
        className={`rates-row${currency === item.code ? " is-selected" : ""}`}
        role="row"
        type="button"
        key={item.code}
        onClick={() => selectCurrency(item.code)}
        aria-label={`Elegir ${item.name}`}
      >
        <span role="cell"><b>{item.code}</b><small>{item.name}</small><small>{statusLabel} · {formatTimestamp(rate.updatedAt)}</small></span>
        {isLive ? (
          <>
            <span role="cell" className="rate-value">{formatRate(rate.sellCents)}<small>Referencia de mercado</small></span>
            <span role="cell" className="rate-value">{formatRate(rate.sellCents)}<small>Conversión estimada · COP por {item.code}</small></span>
          </>
        ) : (
          <>
            <span role="cell" className="rate-value">{formatRate(rate.sellCents)}<small>Compra mesa · COP por {item.code}</small></span>
            <span role="cell" className="rate-value">{formatRate(rate.buyCents)}<small>Venta mesa · COP por {item.code}</small></span>
          </>
        )}
      </button>
    );
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <header className="site-header">
        <a className="brand brand--dark" href="#inicio" aria-label="Euro Manantial, inicio">
          <Image src="/brand/logo-official.png" alt="Euro Manantial" width={172} height={38} priority />
        </a>
        <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}>
          <span className="sr-only">Abrir menú</span>
          <span /><span /><span />
        </button>
        <nav id="main-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Secciones principales">
          <a href="#cotizar" onClick={closeMenu}>Conversor</a>
          <a href="#divisas" onClick={closeMenu}>Tasas</a>
          <a href="#viajes" onClick={closeMenu}>Destinos</a>
          <a href="#como-llegar" onClick={closeMenu}>Visítanos</a>
        </nav>
        <a className="header-quote" href={getAvailabilityUrl()} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
      </header>

      <main>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero-media" aria-hidden="true">
            <Image src="/images/medellin-hero.webp" alt="" fill sizes="100vw" priority />
            <div className="hero-media-shade" />
          </div>
          <div className="hero-grid">
            <div className="hero-copy" data-reveal>
              <h1 id="hero-title">Cambio de divisas en Medellín</h1>
              <p>Calcula cuánto entregas y cuánto recibes. Confirma la tasa y disponibilidad antes de visitar Unicentro.</p>
            </div>
            <div className="hero-tool-grid">
              <div className="hero-quote" data-reveal>
                <QuoteCard
                  currency={currency}
                  mode={mode}
                  amount={amount}
                  snapshot={liveRates.snapshot}
                  qaMode={qaMode}
                  onCurrencyChange={changeCurrency}
                  onModeChange={setMode}
                  onAmountChange={setAmount}
                />
              </div>
              <HistoryPanel currency={currency} />
            </div>
            <div className="hero-location">
              <span>{siteConfig.location} · {siteConfig.floor} · {siteConfig.place}</span>
              <a href={getAvailabilityUrl()}>Consultar disponibilidad</a>
            </div>
          </div>
          <RibbonScene />
        </section>

        <section className="rates-section" id="divisas" aria-labelledby="rates-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal>
              <div>
                <span className="module-index">TASAS</span>
                <h2 id="rates-title">Mesa de cambio</h2>
              </div>
              <p className={`demo-badge${isLive ? " is-live" : ""}`} aria-live="polite">
                {liveRates.status === "loading"
                  ? "Actualizando tasas..."
                  : isLive
                    ? "Referencia de mercado · Wilkinsonpc"
                    : "Tasas propias de la mesa"}
              </p>
            </div>
            <div className="rates-table" role="table" aria-label={isLive ? "Referencia de mercado Wilkinsonpc" : "Tasas propias de la mesa"} data-reveal>
              <div className="rates-row rates-header" role="row">
                <span role="columnheader">Divisa</span>
                <span role="columnheader">{isLive ? "Referencia de mercado" : "Compra mesa"}</span>
                <span role="columnheader">{isLive ? "Conversión estimada" : "Venta mesa"}</span>
              </div>
              {featuredCurrencies.map(renderRateRow)}
            </div>
            <details className="rates-more">
              <summary>Ver las 12 monedas</summary>
              <div className="rates-table" role="table" aria-label="Resto de divisas">
                {remainingCurrencies.map(renderRateRow)}
              </div>
            </details>
            <p className="update-time">
              {isLive
                ? <>Fuente: <a href={liveRates.snapshot?.sourceUrl} target="_blank" rel="noreferrer">Wilkinsonpc · comprobación automática cada minuto</a></>
                : liveRates.status === "loading"
                  ? "Actualizando fuente global..."
                  : <>Fuente global no disponible. {liveRates.error ?? "Se muestran tasas propias de la mesa."}</>}
            </p>
          </div>
        </section>

        <TravelCarousel currency={currency} onQuoteCurrency={quoteCurrency} onSelectCurrency={changeCurrency} />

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
              <p className="location-schedule">{siteConfig.schedule}</p>
              <dl>
                <div><dt>Teléfono</dt><dd>{siteConfig.phone}</dd></div>
                <div><dt>WhatsApp</dt><dd>{siteConfig.mobile}</dd></div>
              </dl>
              <div className="location-actions">
                <a className="button button--gold" href={siteConfig.maps} target="_blank" rel="noreferrer">Cómo llegar</a>
                <a className="button button--outline" href={getAvailabilityUrl()} target="_blank" rel="noreferrer">Consultar disponibilidad</a>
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
                ["¿Cómo sé cuánto voy a recibir?", "El cotizador muestra una conversión estimada. Un asesor confirma disponibilidad antes de la visita."],
                ["¿Puedo comprar o vender divisas?", approvedResponses.currencies],
                ["¿Dónde queda Euro Manantial?", approvedResponses.location],
                ["¿Qué datos necesito llevar?", approvedResponses.requirements],
                ["¿Cuál es el horario?", approvedResponses.schedule],
              ].map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <Image className="footer-logo" src="/brand/logo-official.png" alt="" width={170} height={37} />
        <div>
          <p>Euro Manantial · Unicentro Medellín</p>
          <p>{siteConfig.legalNotice}</p>
          <p>{siteConfig.footerSeal}</p>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <div className="footer-social">
            <a href={siteConfig.facebook} target="_blank" rel="noreferrer">Facebook</a>
            <a href={siteConfig.instagram} target="_blank" rel="noreferrer">Instagram</a>
          </div>
        </div>
      </footer>
      <HelpBubble key={hasChosenCurrency ? currency : "general"} currency={hasChosenCurrency ? currency : undefined} />
    </>
  );
}
