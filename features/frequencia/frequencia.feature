# language: pt
@frequencia
Funcionalidade: Registro, persistência e edição de frequência

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E acessou a tela de chamada de uma turma vinculada com alunos matriculados

  @CT-15
  Cenário: Tentar salvar chamada sem marcações
    Dado que existem alunos listados na sessão de aula sem marcação de presença ou falta
    Quando o professor tenta salvar a chamada sem preencher as marcações
    Então o sistema deve tratar a chamada não preenchida conforme as regras de negócio

  @CT-16
  Cenário: Verificar persistência após atualizar a página
    Dado que o professor marcou presença e falta para os alunos da turma
    E salvou o registro de frequência com sucesso
    Quando o professor atualiza a página no navegador
    Então os registros de frequência salvos devem permanecer exibidos corretamente

  @CT-17
  Cenário: Alterar registro de frequência já realizado
    Dado que existe um registro de frequência previamente salvo para a turma
    Quando o professor altera o status de presença ou falta de um aluno e salva novamente
    Então o sistema deve atualizar o registro respeitando as permissões e regras vigentes