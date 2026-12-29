# language: pt
@autenticacao
Funcionalidade: Autenticação e acesso inicial à plataforma
  Como usuário da plataforma FAP
  Quero me autenticar com minhas credenciais válidas
  Para acessar o Dashboard e os módulos correspondentes ao meu perfil

  @CT-01 @smoke
  Cenário: Realizar login na plataforma com credenciais válidas
    Dado que o usuário está na página de login
    Quando informa suas credenciais válidas e confirma o acesso
    Então o sistema deve autenticar o usuário e exibir o Dashboard

  @CT-02 @regressao
  Cenário: Acessar o Dashboard após autenticação
    Dado que o usuário realizou login com credenciais válidas
    Quando acessa o Dashboard
    Então o Dashboard deve estar disponível para navegação