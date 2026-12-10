# language: pt
@permissoes @frequencia
Funcionalidade: Controle de acesso e permissões no módulo de frequência

  @CT-11
  Cenário: Acessar frequência com perfil Professor
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E possui uma turma vinculada ao seu perfil
    Quando o professor acessa o módulo de turmas e seleciona a frequência da turma vinculada
    Então o sistema deve permitir o acesso à interface de chamada da turma

  @CT-12
  Cenário: Tentar realizar frequência com perfil Gestor da Unidade
    Dado que o usuário está autenticado na plataforma com perfil "Gestor da Unidade"
    Quando o gestor acessa uma turma na plataforma
    Então o sistema deve impedir que o gestor registre, altere ou salve chamadas

  @CT-13
  Cenário: Tentar acessar frequência de turma não vinculada ao professor
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    Quando o professor tenta acessar diretamente a frequência de uma turma não associada ao seu perfil
    Então o sistema deve bloquear o acesso à chamada da turma