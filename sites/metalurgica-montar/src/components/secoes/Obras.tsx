import { obras as lista, type Obra } from '@/lib/obras';

/** Só aparece quando há fotos reais autorizadas em src/lib/obras.ts. */
export function Obras({ obras = lista }: { obras?: Obra[] }) {
  if (obras.length === 0) return null;
  return (
    <section id="obras" data-tom="claro" className="bg-chapa py-[var(--secao)]" aria-labelledby="obras-titulo">
      <div className="conteudo">
        <h2 id="obras-titulo" className="titulo-2">Obras reais</h2>
        <ul className="mt-14 grid gap-x-6 gap-y-14 md:grid-cols-12">
          {obras.map((o, i) => (
            <li key={o.foto} className={['md:col-span-7', 'md:col-span-5 md:mt-32', 'md:col-span-5', 'md:col-span-7 md:-mt-10'][i % 4]}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.foto} width={o.largura} height={o.altura} alt={o.alt} loading="lazy" decoding="async" className="h-auto w-full" />
                <figcaption className="mt-4"><span className="titulo-3 block">{o.titulo}</span>{o.local}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
