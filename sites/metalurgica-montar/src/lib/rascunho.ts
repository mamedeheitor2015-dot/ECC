'use client';
import { useSyncExternalStore } from 'react';
import { camposVazios, type Campos } from './orcamento.ts';

/** Rascunho do pedido, compartilhado entre o ajuste de medidas e o formulário. */
let rascunho: Campos = camposVazios;
const ouvintes = new Set<() => void>();

export function atualizarRascunho(parte: Partial<Campos>) {
  rascunho = { ...rascunho, ...parte };
  ouvintes.forEach((f) => f());
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
}

export const useRascunho = () => useSyncExternalStore(assinar, () => rascunho, () => camposVazios);
