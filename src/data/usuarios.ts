import 'dotenv/config';

export type PerfilUsuario = 'Professor' | 'Gestor da Unidade';

const baseUrl = (process.env.BASE_URL || 'https://test-fap.softexpe.org.br').replace(/\/$/, '');
const useMock = process.env.USE_MOCK === 'true';

export const configAmbiente = {
  baseUrl,
  loginUrl: `${baseUrl}/users/sign_in`,
  useMock,
  email: process.env.FAP_EMAIL || process.env.TEST_EMAIL || (useMock ? 'professor.mock@fap.local' : ''),
  senha: process.env.FAP_SENHA || process.env.TEST_PASSWORD || (useMock ? 'mock-senha' : ''),
  turmaValidaId: process.env.TURMA_VALIDA_ID || (useMock ? 'turma-1' : ''),
  sessaoAulaVinculadaId: process.env.SESSAO_AULA_VINCULADA_ID || (useMock ? 'sessao-1' : ''),
  turmaAulasId: process.env.TURMA_AULAS_ID || '1071',
  turmaHistoricoId: process.env.TURMA_HISTORICO_ID || '1106',
  mesHistorico: process.env.MES_HISTORICO || 'Dezembro',
  turmaSemAlunosId: process.env.TURMA_VAZIA_ID || (useMock ? 'turma-vazia' : ''),
  sessaoAulaNaoVinculadaId: process.env.SESSAO_AULA_NAO_VINCULADA_ID || (useMock ? 'sessao-nao-vinculada' : ''),
  sessaoAulaSemRegistroId: process.env.SESSAO_AULA_SEM_REGISTRO_ID || '',
  totalAlunosEsperado: Number(process.env.TOTAL_ALUNOS_TURMA || (useMock ? 3 : 0)),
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