import { empresa } from '@/lib/empresa';

/** Nome composto em Archivo. Não é um logotipo: troque aqui quando a empresa enviar o oficial. */
export function Marca({ className = '' }: { className?: string }) {
  return (
    <span className={`font-titulo leading-none ${className}`} aria-label={empresa.nomeCurto}>
      <span aria-hidden="true" className="block text-[0.8rem] font-medium [font-stretch:104%]">Metalúrgica</span>
      <span aria-hidden="true" className="block text-[1.5rem] font-extrabold tracking-[-0.04em] [font-stretch:125%]">Montar</span>
    </span>
  );
}
