const SLANG = new Map<string, string>(
  Object.entries({
    vc: "voce",
    vcs: "voces",
    voc: "voce",
    vce: "voce",
    tb: "tambem",
    tbm: "tambem",
    tmb: "tambem",
    pq: "porque",
    pk: "porque",
    pra: "para",
    pro: "para",
    q: "que",
    qto: "quanto",
    qnt: "quanto",
    qnto: "quanto",
    qts: "quantos",
    td: "tudo",
    tds: "todos",
    blz: "beleza",
    vlw: "valeu",
    flw: "falou",
    obg: "obrigado",
    obgd: "obrigado",
    brigado: "obrigado",
    msm: "mesmo",
    n: "nao",
    nn: "nao",
    ta: "esta",
    to: "estou",
    tou: "estou",
    hj: "hoje",
    pf: "por favor",
    pfv: "por favor",
    plz: "por favor",
    dnv: "de novo",
    cmg: "comigo",
    vdd: "verdade",
    ctz: "certeza",
    mt: "muito",
    mto: "muito",
    mts: "muitos",
    carrao: "carro",
    carrinho: "carro",
    carrinhos: "carros",
    carrim: "carro",
    automovel: "carro",
    automoveis: "carros",
    zap: "whatsapp",
    wpp: "whatsapp",
    whats: "whatsapp",
    zapzap: "whatsapp",
    mail: "email",
    eh: "e",
    ehh: "e",
    camionete: "caminhonete",
  }),
);

const NUMBER_WORDS = new Map<string, number>(
  Object.entries({
    dois: 2,
    duas: 2,
    tres: 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
    oito: 8,
    nove: 9,
    dez: 10,
    onze: 11,
    doze: 12,
    treze: 13,
    catorze: 14,
    quatorze: 14,
    quinze: 15,
    dezesseis: 16,
    dezessete: 17,
    dezoito: 18,
    dezenove: 19,
    vinte: 20,
    trinta: 30,
    quarenta: 40,
    cinquenta: 50,
    sessenta: 60,
    setenta: 70,
    oitenta: 80,
    noventa: 90,
    cem: 100,
    cento: 100,
    duzentos: 200,
    trezentos: 300,
    quatrocentos: 400,
    quinhentos: 500,
    seiscentos: 600,
    setecentos: 700,
    oitocentos: 800,
    novecentos: 900,
  }),
);

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/[^a-z0-9$.,\s-]/g, " ")
    .replace(/[.,]+(?=\s|$)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function expandSlang(text: string): string {
  return text
    .split(" ")
    .map((token) => SLANG.get(token) ?? token)
    .join(" ");
}

function isNumberToken(token: string): boolean {
  return token === "mil" || NUMBER_WORDS.has(token);
}

export function replaceNumberWords(text: string): string {
  const tokens = text.split(" ");
  const out: string[] = [];
  let index = 0;

  while (index < tokens.length) {
    if (!isNumberToken(tokens[index])) {
      out.push(tokens[index]);
      index += 1;
      continue;
    }

    let end = index;
    const sequence: string[] = [];
    while (end < tokens.length) {
      const token = tokens[end];
      if (isNumberToken(token)) {
        sequence.push(token);
        end += 1;
      } else if (token === "e" && sequence.length > 0 && end + 1 < tokens.length && isNumberToken(tokens[end + 1])) {
        end += 1;
      } else {
        break;
      }
    }

    if (!sequence.includes("mil")) {
      out.push(...tokens.slice(index, end));
      index = end;
      continue;
    }

    let total = 0;
    let current = 0;
    for (const token of sequence) {
      if (token === "mil") {
        total += (current || 1) * 1000;
        current = 0;
      } else {
        current += NUMBER_WORDS.get(token) ?? 0;
      }
    }
    total += current;
    out.push(String(total));
    index = end;
  }

  return out.join(" ");
}

function distance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i += 1) table[i][0] = i;
  for (let j = 0; j < cols; j += 1) table[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(table[i - 1][j] + 1, table[i][j - 1] + 1, table[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1);
      }
    }
  }

  return table[a.length][b.length];
}

export function correctTokens(text: string, vocabulary: readonly string[], names: readonly string[]): string {
  const known = new Set<string>([...vocabulary, ...names]);
  const longPool = [...vocabulary, ...names];

  return text
    .split(" ")
    .map((token) => {
      if (!/^[a-z]+$/.test(token) || known.has(token) || token.length < 4) return token;

      const pool = token.length >= 5 ? longPool : names;
      const limit = token.length >= 8 ? 2 : 1;
      let best: string | null = null;
      let bestDistance = Infinity;
      let tie = false;

      for (const word of pool) {
        if (word[0] !== token[0] || Math.abs(word.length - token.length) > limit) continue;
        const d = distance(token, word);
        if (d > limit) continue;
        if (d < bestDistance) {
          best = word;
          bestDistance = d;
          tie = false;
        } else if (d === bestDistance && word !== best) {
          tie = true;
        }
      }

      return best && !tie ? best : token;
    })
    .join(" ");
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function hasStem(text: string, stems: readonly string[]): boolean {
  return stems.some((stem) => new RegExp(`(^|\\s)${escapeRegExp(stem)}`).test(text));
}

export function hasWord(text: string, words: readonly string[]): boolean {
  return words.some((word) => new RegExp(`(^|\\s)${escapeRegExp(word)}(?=\\s|$|[.,])`).test(text));
}