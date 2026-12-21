# language: pt
@permissoes @frequencia
Funcionalidade: Controle de acesso e permissões no módulo de frequência
  Como administrador da plataforma FAP
  Quero restringir o lançamento de frequência ao professor vinculado à turma
  Para garantir a integridade dos registros acadêmicos

  @CT-11 @smoke @bloqueado @BUG-03
  Cenário: Acessar frequência com perfil Professor
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E possui uma turma vinculada ao seu perfil
    Quando o professor acessa a frequência da turma vinculada pelo módulo de turmas
    Então o sistema deve permitir o acesso à interface de chamada da turma

  @CT-12 @negativo
  Cenário: Impedir registro de frequência com perfil Gestor da Unidade
    Dado que o usuário está autenticado na plataforma com perfil "Gestor da Unidade"
    Quando o gestor acessa o módulo de chamadas de inscrição
    Então o sistema deve impedir que o gestor registre, altere ou salve chamadas

  @CT-13 @negativo
  Cenário: Impedir acesso à frequência de turma não vinculada ao professor
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    Quando o professor tenta acessar diretamente a frequência de uma turma não vinculada
    Então o sistema deve bloquear o acesso à chamada da turma