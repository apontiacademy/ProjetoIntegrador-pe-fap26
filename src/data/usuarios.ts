export const dadosTeste = {
  baseUrl: process.env.BASE_URL || 'https://test-fap.softexpe.org.br',
  email: process.env.FAP_EMAIL || '',
  senha: process.env.FAP_SENHA || '',
  turmaValidaId: process.env.TURMA_VALIDA_ID || '',
  turmaSemAlunosId: process.env.TURMA_VAZIA_ID || '',
  turmaNaoVinculadaId: process.env.TURMA_NAO_VINCULADA_ID || '',
  totalAlunosEsperado: Number(process.env.TOTAL_ALUNOS_TURMA || 0),
};