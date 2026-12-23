
# language: pt
@frequencia
Funcionalidade: Registro, consulta, persistência e edição de frequência
  Como professor
  Quero registrar, consultar e atualizar a frequência dos alunos nas aulas
  Para manter o histórico de presenças e faltas íntegro e atualizado

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E acessou a tela de chamada de uma turma vinculada com alunos matriculados

  @CT-05 @smoke @bloqueado @BUG-03
  Cenário: Registrar presença e falta dos alunos na chamada
    Dado que existem alunos na lista de chamada
    Quando o professor registra presença para um aluno e falta para outro
    E salva a chamada
    Então os registros de presença e falta devem ser salvos corretamente
    E o sistema deve exibir uma confirmação de salvamento

  @CT-06 @regressao @bloqueado @BUG-03
  Cenário: Consultar histórico de frequência da turma
    Dado que existem registros de presença e falta salvos para a turma
    Quando o professor acessa o histórico de frequência da turma
    Então o sistema deve exibir os alunos e seus respectivos status de frequência
    E deve apresentar os registros associados à sessão de aula correspondente

  @CT-15 @negativo @bloqueado @BUG-03
  Cenário: Impedir salvamento de chamada sem marcações
    Dado que todos os alunos da sessão estão sem marcação de frequência
    Quando o professor tenta salvar a chamada sem preencher as marcações
    Então o sistema deve impedir o salvamento
    E deve exibir uma mensagem informando que existem marcações pendentes

  @CT-16 @regressao @bloqueado @BUG-03
  Cenário: Manter registros de frequência após atualizar a página
    Dado que existem registros de frequência salvos para a turma
    Quando o professor registra a frequência dos alunos
    E salva a chamada
    E atualiza a página no navegador
    Então os mesmos registros de frequência devem continuar exibidos

  @CT-17 @regressao @bloqueado @BUG-03
  Cenário: Alterar o status de frequência de um aluno
    Dado que existe um aluno com frequência já registrada
    Quando o professor altera o status de frequência desse aluno
    E salva a chamada
    Então o novo status deve ser exibido para o aluno
    E a alteração deve permanecer salva após atualizar a página
