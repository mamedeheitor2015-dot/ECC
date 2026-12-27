export const FORMULARIO = 'orcamento';
export const LIMITE_ANEXO = 7 * 1024 * 1024;
export const EXTENSOES = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'heic', 'dwg', 'dxf'];
export const TIPOS_OBRA = ['Industrial', 'Comercial', 'Residencial', 'Serralheria', 'Ainda não sei'] as const;
export type TipoObra = (typeof TIPOS_OBRA)[number];

export type Campos = {
  tipo: string;
  largura: string;
  comprimento: string;
  altura: string;
  cidade: string;
  telefone: string;
};
export type CampoComErro = keyof Campos | 'anexo';
export type Erros = Partial<Record<CampoComErro, string>>;
export const camposVazios: Campos = { tipo: '', largura: '', comprimento: '', altura: '', cidade: '', telefone: '' };

export const soDigitos = (v: string) => v.replace(/\D/g, '');

/** Aceita colar com +55 ou zero na frente do DDD. */
function telefoneNacional(v: string) {
  let d = soDigitos(v);
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 11);
}

export function formatarTelefone(v: string) {
  const d = telefoneNacional(v);
  if (d.length <= 2) return d;
  const corte = d.length > 10 ? 7 : 6;
  const fim = d.slice(corte);
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${fim ? `-${fim}` : ''}`;
}

export function telefoneValido(v: string) {
  const d = telefoneNacional(v);
  return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(d);
}

export function medidaValida(v: string) {
  if (!v.trim()) return true;
  const texto = v.trim().replace(',', '.');
  return /^\d{1,4}(\.\d{1,2})?$/.test(texto) && Number(texto) > 0;
}

export function validarAnexo(arquivo: { name: string; size: number } | null) {
  if (!arquivo || arquivo.size === 0) return undefined;
  const ext = arquivo.name.split('.').pop()?.toLowerCase() ?? '';
  if (!EXTENSOES.includes(ext)) return 'Formato não aceito. Envie PDF, foto (JPG, PNG, WEBP, HEIC), DWG ou DXF.';
  if (arquivo.size > LIMITE_ANEXO) return 'O arquivo passa de 7 MB. Envie uma versão menor.';
  return undefined;
}

export function validar(c: Campos, anexo: { name: string; size: number } | null): Erros {
  const erros: Erros = {};
  if (!(TIPOS_OBRA as readonly string[]).includes(c.tipo)) erros.tipo = 'Escolha o tipo de obra.';
  for (const m of ['largura', 'comprimento', 'altura'] as const) {
    if (!medidaValida(c[m])) erros[m] = 'Use só números, em metros. Exemplo: 12,5.';
  }
  if (c.cidade.trim().length < 2) erros.cidade = 'Informe a cidade da obra.';
  if (!c.telefone.trim()) erros.telefone = 'Informe um telefone para o retorno.';
  else if (!telefoneValido(c.telefone)) erros.telefone = 'Confira o número: DDD e telefone, como (77) 98888-7777.';
  const erroAnexo = validarAnexo(anexo);
  if (erroAnexo) erros.anexo = erroAnexo;
  return erros;
}

/** Envia para o Netlify Forms. Só considera sucesso com resposta 2xx. */
export async function enviarOrcamento(c: Campos, anexo: File | null, armadilha: string) {
  const dados = new FormData();
  dados.set('form-name', FORMULARIO);
  for (const [nome, valor] of Object.entries(c)) dados.set(nome, valor.trim());
  dados.set('site', armadilha);
  if (anexo && anexo.size > 0) dados.set('anexo', anexo);
  const resposta = await fetch('/__forms.html', { method: 'POST', body: dados, signal: AbortSignal.timeout(45_000) });
  if (!resposta.ok) throw new Error(`Envio recusado (${resposta.status})`);
}
