export const siteConfig = {
  location: "Centro Comercial Unicentro",
  place: "Local 320",
  floor: "Segundo piso",
  address: "Centro Comercial Unicentro",
  schedule: "Horario por confirmar",
  phone: "(604) 444 56 72",
  mobile: "+57 323 313 8253",
  email: "divisaseuromanantialum@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=100063747528289",
  instagram: "https://www.instagram.com/euromanantial/",
  legalNotice: "Operamos bajo la supervisión y vigilancia de la DIAN y el Banco de la República de Colombia.",
  whatsapp: "https://wa.me/573233138253?text=Hola%2C%20quiero%20confirmar%20una%20cotizaci%C3%B3n",
  maps: "https://www.google.com/maps/search/?api=1&query=Centro+Comercial+Unicentro+Medellin",
};

export function getAvailabilityUrl(currency: string) {
  const message = `Hola, quiero consultar disponibilidad para ${currency}.`;
  return `https://wa.me/573233138253?text=${encodeURIComponent(message)}`;
}
