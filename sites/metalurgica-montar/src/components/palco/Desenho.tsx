import { arestas, ordemTipos, pecas, type Peca, type TipoPeca, type Vec3 } from '@/lib/galpao';
import { projetar, quadros } from '@/lib/camera';

const E = 1000;
const quadro = quadros[0];
const pt = (p: Vec3) => projetar(p, quadro).map((n) => Math.round(n * E * 10) / 10).join(' ');

const caminho = (p: Peca) => arestas(p).map(([a, b]) => `M${pt(a)}L${pt(b)}`).join('');

/** Define uma vez os traços de cada tipo de peça; os desenhos reutilizam com <use>. */
export function DefinicoesDesenho() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {ordemTipos.map((t) => (
          <path key={t} id={`d-${t}`} className="traco" pathLength={1} d={pecas.filter((p) => p.tipo === t).map(caminho).join('')} />
        ))}
      </defs>
    </svg>
  );
}

const usos = (classe?: (t: TipoPeca) => string) => ordemTipos.map((t) => <use key={t} href={`#d-${t}`} className={classe?.(t)} />);

export function DesenhoHero() {
  return (
    <svg className="desenho-hero" viewBox="-1000 -500 2000 1000" aria-hidden="true">
      {usos()}
    </svg>
  );
}

export function DesenhoEtapa({ classe, rotulo }: { classe: (t: TipoPeca) => string; rotulo: string }) {
  return (
    <svg className="desenho-etapa" viewBox="-500 -250 1040 640" role="img" aria-label={rotulo}>
      {usos(classe)}
    </svg>
  );
}
