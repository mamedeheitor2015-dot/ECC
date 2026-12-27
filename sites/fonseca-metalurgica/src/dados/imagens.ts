/** Ilustrações renderizadas em arte/cenas.py. Nenhuma é foto da empresa. */
export const imagens = {
  "oficina-larga": { w: 1920, h: 1080, alt: "" },
  "oficina-alta": { w: 900, h: 1600, alt: "" },
  "porta-larga": { w: 1920, h: 1080, alt: "" },
  "porta-alta": { w: 900, h: 1600, alt: "" },
  fachada: { w: 2000, h: 1125, alt: "Porta de enrolar de aço a meia altura ao anoitecer, com a luz do comércio saindo para a calçada." },
  portao: { w: 1800, h: 1125, alt: "Portão deslizante azul de barras verticais, fechado entre um muro e um pilar claros." },
  "portao-cena": { w: 1800, h: 600, alt: "Portão deslizante azul com motor, cremalheira e trilho aparentes, entre um muro e um pilar claros." },
  estrutura: { w: 2000, h: 1125, alt: "Galpão em estrutura metálica azul, com colunas, treliças e terças aparentes." },
  "inox-tubo": { w: 1500, h: 1000, alt: "Encontro de tubos de inox escovado com cordão de solda aparente." },
  "inox-chapa": { w: 1000, h: 1250, alt: "Peças de chapa de inox dobradas em degrau e em perfil U." },
  churrasqueira: { w: 1200, h: 1200, alt: "Churrasqueira de aço escuro com grelha de barras e prateleira embaixo." },
  "churrasqueira-grelha": { w: 1500, h: 1000, alt: "Grelha de barras de aço vista de perto, com brasa acesa por baixo." },
  lixeira: { w: 1000, h: 1250, alt: "Lixeira de calçada com cesto de tela galvanizada e pé central azul." },
  "lixeira-grade": { w: 1200, h: 1200, alt: "Canto do cesto da lixeira, com a tela soldada na moldura." },
} as const;
export type ImagemId = keyof typeof imagens;
export const LARGURAS = [640, 1080];
