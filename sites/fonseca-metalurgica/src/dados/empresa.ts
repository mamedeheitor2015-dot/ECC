/** Única fonte de dados da empresa. Só entra aqui o que foi verificado (Google Maps e Instagram, 27/12/2026). */
export const empresa = {
  nome: "Fonseca Metalúrgica",
  anos: 38,
  lema: ["Dedicação.", "Compromisso.", "Experiência."],
  rua: "Rua Neuzira Guedes, 4108",
  bairro: "Tiradentes",
  cidade: "Porto Velho",
  uf: "RO",
  cep: "76824-634",
  telefone: "(69) 99981-9733",
  telefoneLink: "tel:+5569999819733",
  whatsapp: "5569999819733",
  instagram: "@fonsecametalurgica",
  instagramLink: "https://www.instagram.com/fonsecametalurgica/",
} as const;

const destino = encodeURIComponent(
  `${empresa.nome}, ${empresa.rua}, ${empresa.bairro}, ${empresa.cidade}, ${empresa.uf}, ${empresa.cep}`,
);
export const linkRota = `https://www.google.com/maps/dir/?api=1&destination=${destino}`;
export const linkMapaEmbutido = `https://www.google.com/maps?q=${destino}&hl=pt-BR&z=16&output=embed`;

/** Endereço público do site. Netlify e Vercel preenchem sozinhos; em outro lugar, defina NEXT_PUBLIC_SITE_URL. */
export const urlSite = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/$/, "");
