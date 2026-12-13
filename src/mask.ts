// Esconde dados sensíveis antes de gravar no log
export function   mask(text: string): string {
  return text
    // Cartão: 16 dígitos (com ou sem espaço/hífen), mantém só os 4 últimos
    .replace(/\b(?:\d[ -]?){12}(\d{4})\b/g, "**** **** **** $1")
    // CPF: 123.456.789-09 ou 12345678909
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "***.***.***-**")
    // Senha: "senha":"valor", password=valor
    .replace(/("?(senha|password)"?\s*[:=]\s*"?)[^",\s}]+/gi, "$1****");
}
