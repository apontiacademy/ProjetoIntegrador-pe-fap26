import { test } from '../fixtures';

/**
 * Cenários vinculados às regras de exceção em aberto junto ao PO/Coordenação
 * (CONTEXT.md Seção 1.3 e Seção 9 | Plano de Testes - Grupo 1.pdf Seção 13).
 *
 * Em estrita conformidade com a Regra Zero, nenhum comportamento esperado é presumido aqui:
 * todos os cenários permanecem marcados com test.fixme até resposta oficial do PO.
 */
test.describe('Regras de Exceção Pendentes de Validação do PO (Grupo 01 - Matrícula)', () => {
  test.fixme(
    'MAT-12 | [Negativo | Alta | RP-04] Tentar efetivar matrícula ou remanejar fora da janela (Período de Matrícula Finalizado ou anterior)',
    async () => {
      // Pendência PO/Coordenação (CONTEXT.md Seção 9):
      // O Gestor da Unidade pode forçar exceção para matricular/remanejar fora da janela
      // ou o sistema deve bloquear rigidamente?
    }
  );

  test.fixme(
    'MAT-14 | [Negativo | Média | RP-04] Tentar reativar Matrícula Cancelada ou regredir status de Matriculado',
    async () => {
      // Pendência PO/Coordenação (CONTEXT.md Seção 9):
      // O Gestor da Unidade pode reativar matrícula cancelada (#inscription_is_registration_canceled_false)
      // ou regredir status de usuário matriculado, ou o sistema deve bloquear rigidamente?
    }
  );

  test.fixme(
    'MAT-16 | [Negativo/Limite | Alta | RP-04] Excluir registro de usuário matriculado pelo ícone de lixeira na Lista de Inscritos',
    async () => {
      // Pendência PO/Coordenação (CONTEXT.md Seção 9):
      // O sistema deve bloquear rigidamente a exclusão de usuário matriculado via ícone Remover
      // (a.btn-icon[aria-label="Remover"] -> modal #modal_destroy_{id}) ou permitir com atualização
      // consistente de Alocados/Vagas?
    }
  );
});
