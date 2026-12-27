import { ordemTipos, FASES, type Fase, type TipoPeca, infoPecas } from '@/lib/galpao';
import { DefinicoesDesenho, DesenhoEtapa } from './Desenho';
import { Hero } from './Hero';
import { Palco } from './Palco';

const tiposDaFase: Record<Fase, TipoPeca[]> = {
  fundacao: ['bloco', 'placa'],
  pilares: ['pilar', 'contraventamento'],
  trelicas: ['trelica', 'terca'],
  cobertura: ['telha'],
};
const nomeFase: Record<Fase, string> = { fundacao: 'a fundação', pilares: 'os pilares', trelicas: 'as treliças e terças', cobertura: 'a cobertura' };
const faseDe = (t: TipoPeca) => FASES.findIndex((f) => tiposDaFase[f].includes(t));

/** Prepara no build os desenhos SVG usados no hero e na versão sem 3D. */
export function PalcoServidor() {
  const desenhos = FASES.map((f, i) => (
    <DesenhoEtapa key={f} rotulo={`Desenho do galpão com ${nomeFase[f]} em destaque`} classe={(t) => (faseDe(t) === i ? 'atual' : faseDe(t) < i ? 'feita' : 'futura')} />
  ));
  const pecas = Object.fromEntries(
    ordemTipos.map((sel) => [sel, <DesenhoEtapa key={sel} rotulo={`Desenho do galpão com ${infoPecas[sel].plural.toLowerCase()} em destaque`} classe={(t) => (t === sel ? 'atual' : 'futura')} />]),
  ) as Record<TipoPeca, React.ReactNode>;
  return (
    <>
      <DefinicoesDesenho />
      <Palco hero={<Hero />} desenhos={desenhos} desenhosPecas={pecas} desenhoPecas={<DesenhoEtapa rotulo="Desenho do galpão completo" classe={() => 'feita'} />} />
    </>
  );
}
