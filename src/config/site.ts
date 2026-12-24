export const siteConfig = {
  location: "Unicentro Medellín",
  place: "Local 320",
  floor: "Segundo piso",
  address: "Diagonal 66B n.º 34A-76",
  schedule: "Horario especial pendiente de aprobación",
  phone: "(604) 444 56 72",
  mobile: "+57 323 313 8253",
  email: "divisaseuromanantialum@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=100063747528289",
  instagram: "https://www.instagram.com/euromanantial/",
  legalNotice: "Texto institucional pendiente de aprobación.",
  footerSeal: "Sello institucional pendiente de aprobación.",
  whatsappNumber: "573233138253",
  maps: "https://www.google.com/maps/search/?api=1&query=Diagonal+66B+34A-76+Unicentro+Medellin",
};

export const approvedResponses = {
  schedule: "El horario regular está por confirmar. El horario especial también está pendiente de aprobación.",
  location: "Estamos en Unicentro Medellín, Diagonal 66B n.º 34A-76, segundo piso, local 320.",
  requirements: "Los requisitos de identificación están pendientes de aprobación. Un asesor puede confirmar qué documento necesitas antes de tu visita.",
  currencies: "Puedes comprar o vender USD, EUR, MXN, CAD, PEN, AUD, BRL, GBP, DOP, CLP, CHF y ARS. Consulta disponibilidad antes de venir.",
} as const;

export function getWhatsAppUrl(message: string) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getAvailabilityUrl(currency?: string) {
  const message = currency
    ? `Hola, quiero consultar disponibilidad para ${currency}.`
    : "Hola, quiero consultar disponibilidad.";
  return getWhatsAppUrl(message);
}
