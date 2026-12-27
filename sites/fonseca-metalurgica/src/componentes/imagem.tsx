import { imagens, LARGURAS, type ImagemId } from "@/dados/imagens";

export function fontes(id: ImagemId) {
  const { w } = imagens[id];
  return [...LARGURAS.filter((l) => l < w).map((l) => `/img/${id}-${l}.webp ${l}w`), `/img/${id}.webp ${w}w`].join(", ");
}

export function Imagem({ id, sizes, className, prioridade, alt }: { id: ImagemId; sizes: string; className?: string; prioridade?: boolean; alt?: string }) {
  const { w, h, alt: padrao } = imagens[id];
  return (
    <img src={`/img/${id}.webp`} srcSet={fontes(id)} sizes={sizes} width={w} height={h} alt={alt ?? padrao} className={className}
      loading={prioridade ? "eager" : "lazy"} fetchPriority={prioridade ? "high" : undefined} decoding="async" />
  );
}
