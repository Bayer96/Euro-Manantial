"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { approvedResponses, getWhatsAppUrl } from "@/config/site";
import { CurrencyCode } from "@/features/quote/rates";

interface HelpBubbleProps {
  currency?: CurrencyCode;
}

type Topic = keyof typeof approvedResponses;

export function HelpBubble({ currency }: HelpBubbleProps) {
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [question, setQuestion] = useState("");
  const [message, setMessage] = useState(() => currency
    ? `Hola, quiero consultar disponibilidad para ${currency}.`
    : "Hola, quiero consultar disponibilidad.");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.querySelector<HTMLElement>("button, input, textarea, a")?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const answerTopic = (topic: Topic) => {
    setReply(approvedResponses[topic]);
  };

  const submitQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = question.toLowerCase();
    if (normalized.includes("asesor") || normalized.includes("persona") || normalized.includes("confirm")) {
      setReply("Un asesor puede confirmar esta información. Usa el acceso de WhatsApp visible.");
      return;
    }
    if (normalized.includes("horario")) answerTopic("schedule");
    else if (normalized.includes("ubic") || normalized.includes("direcci") || normalized.includes("donde")) answerTopic("location");
    else if (normalized.includes("document") || normalized.includes("ident") || normalized.includes("requis")) answerTopic("requirements");
    else if (normalized.includes("divisa") || normalized.includes("moneda") || normalized.includes("compr") || normalized.includes("vend")) answerTopic("currencies");
    else setReply("No puedo confirmar esa información. Habla con un asesor por WhatsApp.");
  };

  return (
    <div className="help-bubble">
      {open && (
        <div
          id="help-dialog"
          className="help-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-title"
          ref={dialogRef}
          onKeyDown={onDialogKeyDown}
        >
          <div className="help-dialog__heading">
            <div>
              <span>Ayuda</span>
              <h2 id="help-title">¿Qué necesitas confirmar?</h2>
            </div>
            <button type="button" aria-label="Cerrar ayuda" onClick={close}>×</button>
          </div>
          <div className="help-quick">
            <button type="button" onClick={() => answerTopic("schedule")}>Horario</button>
            <button type="button" onClick={() => answerTopic("location")}>Ubicación</button>
            <button type="button" onClick={() => answerTopic("requirements")}>Requisitos</button>
            <button type="button" onClick={() => answerTopic("currencies")}>Divisas</button>
          </div>
          <div className="help-response" aria-live="polite">
            {reply || "Elige un tema o escribe una pregunta. No se conserva el historial."}
          </div>
          <form onSubmit={submitQuestion}>
            <label htmlFor="help-question">Pregunta</label>
            <input id="help-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ej. ¿Dónde quedan?" />
            <button type="submit">Consultar</button>
          </form>
          <label htmlFor="help-whatsapp-message">Mensaje de WhatsApp editable</label>
          <textarea
            id="help-whatsapp-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={3}
          />
          <a className="help-whatsapp" href={getWhatsAppUrl(message)} target="_blank" rel="noreferrer">
            Hablar con un asesor por WhatsApp
          </a>
        </div>
      )}
      <button
        ref={triggerRef}
        className="help-trigger"
        type="button"
        aria-expanded={open}
        aria-controls="help-dialog"
        onClick={() => setOpen((value) => !value)}
      >
        Ayuda
      </button>
    </div>
  );
}
