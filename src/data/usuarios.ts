export type PerfilUsuario = 'Professor' | 'Gestor da Unidade';

const baseUrl = (process.env.BASE_URL || 'https://test-fap.softexpe.org.br').replace(/\/$/, '');

export const configAmbiente = {
  baseUrl,
  loginUrl: `${baseUrl}/users/sign_in`,
  email: process.env.FAP_EMAIL || process.env.TEST_EMAIL || '',
  senha: process.env.FAP_SENHA || process.env.TEST_PASSWORD || '',
  turmaValidaId: process.env.TURMA_VALIDA_ID || '',
  turmaSemAlunosId: process.env.TURMA_VAZIA_ID || '',
  turmaNaoVinculadaId: process.env.TURMA_NAO_VINCULADA_ID || '',
  totalAlunosEsperado: Number(process.env.TOTAL_ALUNOS_TURMA || 0),
  dataAulaValida: process.env.DATA_AULA_VALIDA || '2026-12-07',
  dataAulaInvalida: process.env.DATA_AULA_INVALIDA || '1800-01-01',
  headless: process.env.CI === 'true' || process.env.HEADLESS === 'true',
};

export function validarCredenciais(): void {
  if (!configAmbiente.email || !configAmbiente.senha) {
    throw new Error(
      'Credenciais não configuradas. Copie .env.example para .env e preencha FAP_EMAIL e FAP_SENHA.'
    );
  }
}

export function formatarDataBr(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split('-');
  if (!ano || !mes || !dia) {
    return dataIso;
  }
  return `${dia}/${mes}/${ano}`;
}