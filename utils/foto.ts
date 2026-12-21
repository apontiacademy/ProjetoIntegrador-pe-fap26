import * as zlib from 'zlib';

function crc32(buf: Buffer): number {
  let c: number;
  let crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(tipo: string, dados: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(dados.length);
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([len, corpo, crc]);
}

/**
 * Gera uma foto PNG aleatória (gradiente colorido com ruído), em memória.
 * Cada chamada produz uma imagem diferente. Tamanho padrão: 400x400.
 */
export function gerarFotoPng(largura = 400, altura = 400): Buffer {
  const rand = () => Math.floor(Math.random() * 256);
  const [r1, g1, b1] = [rand(), rand(), rand()];
  const [r2, g2, b2] = [rand(), rand(), rand()];

  const linhas: Buffer[] = [];
  for (let y = 0; y < altura; y++) {
    const linha = Buffer.alloc(1 + largura * 3);
    linha[0] = 0; // filtro "none"
    for (let x = 0; x < largura; x++) {
      const t = (x + y) / (largura + altura);
      const ruido = Math.floor(Math.random() * 24) - 12;
      const i = 1 + x * 3;
      linha[i] = Math.max(0, Math.min(255, Math.round(r1 + (r2 - r1) * t) + ruido));
      linha[i + 1] = Math.max(0, Math.min(255, Math.round(g1 + (g2 - g1) * t) + ruido));
      linha[i + 2] = Math.max(0, Math.min(255, Math.round(b1 + (b2 - b1) * t) + ruido));
    }
    linhas.push(linha);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(largura, 0);
  ihdr.writeUInt32BE(altura, 4);
  ihdr[8] = 8; // 8 bits por canal
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(linhas))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
