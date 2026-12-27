"use client";
import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { ServicoId } from "@/dados/servicos";

type Cor = "brasa" | "azul" | "zinco" | "aco";
export const EVENTO_SERVICO = "fonseca:servico";

/** Leva ao formulário; se receber um serviço, a primeira pergunta já chega respondida. */
export function BotaoOrcamento({ servico, cor = "brasa", className = "", children = "Pedir orçamento no WhatsApp", aoClicar }:
  { servico?: ServicoId; cor?: Cor; className?: string; children?: ReactNode; aoClicar?: () => void }) {
  return (
    <a href="#orcamento" className={`botao botao-${cor} ${className}`}
      onClick={(e) => { aoClicar?.(); if (!document.getElementById("orcamento")) { e.preventDefault(); location.href = "/#orcamento"; return; } if (servico) window.dispatchEvent(new CustomEvent(EVENTO_SERVICO, { detail: servico })); }}>
      <MessageCircle size={22} strokeWidth={2.2} aria-hidden className="shrink-0" />{children}
    </a>
  );
}
