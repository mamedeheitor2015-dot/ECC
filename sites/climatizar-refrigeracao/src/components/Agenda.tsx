'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AparelhoId } from '@/content/sintomas';

type Escolha = { aparelho: AparelhoId | ''; sintoma: string };
type Agenda = { escolha: Escolha; preencher: (e: Escolha) => void };

const Contexto = createContext<Agenda | null>(null);

/** Leva o aparelho e o sintoma escolhidos em qualquer seção até o formulário. */
export function AgendaProvider({ children }: { children: ReactNode }) {
  const [escolha, setEscolha] = useState<Escolha>({ aparelho: '', sintoma: '' });
  const preencher = useCallback((e: Escolha) => setEscolha(e), []);
  const valor = useMemo(() => ({ escolha, preencher }), [escolha, preencher]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useAgenda() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useAgenda precisa de AgendaProvider');
  return c;
}

type ElosProps = { aparelho: AparelhoId; sintoma?: string; className?: string; children: ReactNode };

export function EloAgendar({ aparelho, sintoma = '', className, children }: ElosProps) {
  const { preencher } = useAgenda();
  return (
    <a href="#agendamento" className={className} onClick={() => preencher({ aparelho, sintoma })}>
      {children}
    </a>
  );
}
