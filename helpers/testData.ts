/**
 * Geradores de dados exclusivamente fictícios com prefixo obrigatório `G01`
 * para evitar colisão com outras equipes (CONTEXT.md Seção 1.4).
 */

export interface FictionalInscriptionData {
  name: string;
  email: string;
  cpf: string;
  rg: string;
  birthdate: string;
  phoneNumber: string;
  zipCode: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
}

function calculateCpfDigit(digits: number[]): number {
  const factorStart = digits.length + 1;
  const sum = digits.reduce((acc, digit, index) => acc + digit * (factorStart - index), 0);
  const remainder = (sum * 10) % 11;
  return remainder >= 10 ? 0 : remainder;
}

/**
 * Gera um CPF matematicamente válido porém totalmente fictício para massa de testes.
 */
export function generateFictionalCpf(formatted = true): string {
  const base: number[] = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));

  // Evita sequências triviais com todos os dígitos iguais.
  if (base.every((d) => d === base[0])) {
    base[0] = (base[0] + 1) % 10;
  }

  const d1 = calculateCpfDigit(base);
  const d2 = calculateCpfDigit([...base, d1]);
  const raw = [...base, d1, d2].join('');

  if (!formatted) {
    return raw;
  }

  return `${raw.slice(0, 3)}.${raw.slice(3, 6)}.${raw.slice(6, 9)}-${raw.slice(9, 11)}`;
}

/**
 * Constrói dados fictícios de um usuário inscrito com prefixo obrigatório `G01`.
 */
export function buildG01InscriptionData(
  overrides: Partial<FictionalInscriptionData> = {}
): FictionalInscriptionData {
  const uniqueSuffix = `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

  return {
    name: `G01 Usuario Inscrito ${uniqueSuffix}`,
    email: `g01.inscrito.${uniqueSuffix}@teste.example.com`,
    cpf: generateFictionalCpf(true),
    rg: `9${uniqueSuffix}`,
    birthdate: '15/05/2000',
    phoneNumber: '(81) 90000-0001',
    zipCode: '50000-000',
    address: 'Rua Ficticia G01',
    addressNumber: '100',
    neighborhood: 'Bairro Teste G01',
    ...overrides,
  };
}
