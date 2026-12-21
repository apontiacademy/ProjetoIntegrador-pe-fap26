// Gerador local de dados fictícios (equivalente ao "Gerador de dados fictícios" da plataforma)

function digito(base: number[]): number {
  const peso = base.length + 1;
  const soma = base.reduce((acc, n, i) => acc + n * (peso - i), 0);
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

/** Gera um CPF matematicamente válido (nunca todos os dígitos iguais). */
export function gerarCpf(formatado = true): string {
  let base: number[];
  do {
    base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  } while (base.every((n) => n === base[0]));
  const d1 = digito(base);
  const d2 = digito([...base, d1]);
  const cpf = [...base, d1, d2].join('');
  return formatado
    ? `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`
    : cpf;
}

const NOMES: string[] = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'Lucas'];
const SOBRENOMES: string[] = ['Silva', 'Souza', 'Oliveira', 'Santos', 'Lima', 'Pereira', 'Costa', 'Ribeiro', 'Alves', 'Barbosa'];

function sortear(lista: string[]): string {
  return lista[Math.floor(Math.random() * lista.length)];
}

/** Nome completo fictício, diferente a cada chamada. */
export function gerarNome(): string {
  return `${sortear(NOMES)} ${sortear(SOBRENOMES)} ${sortear(SOBRENOMES)}`;
}

export interface Candidato {
  nome: string;
  dataNascimento: string;
  cpf: string;
  rg: string;
  cep: string;
  numero: string;
  email: string;
  telefone: string;
}

export function gerarCandidato(overrides: Partial<Candidato> = {}): Candidato {
  const sufixo = Date.now().toString(36) + Math.floor(Math.random() * 1000);
  return {
    nome: gerarNome(),
    dataNascimento: '15/03/1980',
    cpf: gerarCpf(),
    rg: '66.386.213-9',
    cep: '54762-260',
    numero: '117',
    email: `aluno.${sufixo}@teste.com`,
    telefone: '(81) 96565-4654',
    ...overrides,
  };
}
