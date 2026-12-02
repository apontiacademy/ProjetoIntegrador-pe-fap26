# language: pt
# Plano de Testes Grupo 04
# Casos de teste em Gherkin · Teste Integrado (fluxo Bootcamp) · 20 cenários
# Ambiente: https://test-fap.softexpe.org.br/ (somente teste)
# Dados fictícios gerados pelo Dev Tools, identificados com o prefixo "G04"
# Nota de corte usada como exemplo: 7,0 (pendente de confirmação, seção 13)

Funcionalidade: Teste integrado da jornada do aluno no fluxo Bootcamp
  Como Gestor da Unidade
  Quero que os dados e o status do aluno passem corretamente entre os módulos
  Para que só alunos aprovados cheguem à Residência e cada perfil acesse apenas o que lhe é permitido

  # ---------------------------------------------------------------
  # Inscrição → Matrícula
  # ---------------------------------------------------------------

  @CT-001 @alta @feliz
  Cenário: Inscrição aprovada fica disponível para matrícula
    Dado que o candidato "G04 Candidato Aprovado" tem a inscrição com status "Aprovada"
    E que estou logado como Gestor da Unidade
    Quando acesso o módulo de Matrícula
    Então o candidato "G04 Candidato Aprovado" deve aparecer como disponível para matrícula

  @CT-002 @alta @feliz
  Cenário: Dados da inscrição chegam iguais à Matrícula
    Dado que o candidato "G04 Candidato Aprovado" tem a inscrição aprovada com os dados:
      | campo    | valor                      |
      | nome     | G04 Candidato Aprovado     |
      | e-mail   | g04.aprovado@teste.com     |
      | documento| 000.000.000-00             |
      | turma    | Bootcamp G04               |
    E que estou logado como Gestor da Unidade
    Quando matriculo o candidato "G04 Candidato Aprovado"
    Então os dados exibidos na Matrícula devem ser iguais aos da inscrição
    E nenhum campo deve estar vazio ou alterado

  @CT-003 @alta @erro
  Esquema do Cenário: Candidato com inscrição não aprovada não pode ser matriculado
    Dado que o candidato "<candidato>" tem a inscrição com status "<status>"
    E que estou logado como Gestor da Unidade
    Quando tento matricular o candidato "<candidato>"
    Então o sistema deve bloquear a matrícula
    E deve exibir uma mensagem informando que a inscrição não está aprovada

    Exemplos:
      | candidato              | status    |
      | G04 Candidato Pendente | Pendente  |
      | G04 Candidato Reprovado| Reprovada |

  # ---------------------------------------------------------------
  # Matrícula → Frequência
  # ---------------------------------------------------------------

  @CT-004 @alta @feliz
  Cenário: Aluno matriculado aparece na frequência da sua turma
    Dado que o aluno "G04 Aluno Ativo" está matriculado na turma "Bootcamp G04"
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando abro a lista de frequência da turma "Bootcamp G04"
    Então o aluno "G04 Aluno Ativo" deve aparecer na lista
    E ele não deve aparecer na lista de frequência de outras turmas

  @CT-005 @alta @erro
  Cenário: Candidato não matriculado não aparece na frequência
    Dado que o candidato "G04 Candidato Aprovado" tem a inscrição aprovada mas não foi matriculado
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando abro a lista de frequência da turma "Bootcamp G04"
    Então o candidato "G04 Candidato Aprovado" não deve aparecer na lista

  # ---------------------------------------------------------------
  # Frequência → Bootcamp
  # ---------------------------------------------------------------

  @CT-006 @alta @feliz
  Cenário: Frequência acima do mínimo e nota de aprovação resultam em aprovado
    Dado que o aluno "G04 Aluno Ativo" tem frequência acima do mínimo exigido
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando lanço a nota "8,0" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então o resultado do aluno no Bootcamp deve ser "Aprovado"

  @CT-007 @alta @erro
  Cenário: Frequência 100% com nota de reprovação resulta em reprovado
    Dado que o aluno "G04 Aluno Ativo" tem 100% de frequência
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando lanço a nota "4,0" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então o resultado do aluno no Bootcamp deve ser "Reprovado"

  # ---------------------------------------------------------------
  # Bootcamp → Residência
  # ---------------------------------------------------------------

  @CT-008 @alta @limite
  Cenário: Nota exatamente igual à nota de corte
    Dado que o aluno "G04 Aluno Ativo" tem frequência acima do mínimo exigido
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando lanço a nota "7,0" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então o status do aluno deve ser "Apto para Residência"

  @CT-009 @alta @limite
  Cenário: Nota imediatamente abaixo da nota de corte
    Dado que o aluno "G04 Aluno Ativo" tem frequência acima do mínimo exigido
    E que estou logado como Professor da turma "Bootcamp G04"
    Quando lanço a nota "6,9" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então o status do aluno deve ser "Reprovado"
    E o aluno não deve ficar "Apto para Residência"

  @CT-010 @media @erro
  Esquema do Cenário: Nota inválida não é aceita
    Dado que estou logado como Professor da turma "Bootcamp G04"
    Quando tento lançar a nota "<nota>" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então o sistema não deve salvar a nota
    E deve exibir uma mensagem de nota inválida

    Exemplos:
      | nota |
      | -1   |
      | 11   |
      |      |
      | abc  |

  @CT-011 @media @exploratorio
  Esquema do Cenário: Nota com vírgula e com ponto é tratada da mesma forma
    Dado que estou logado como Professor da turma "Bootcamp G04"
    Quando lanço a nota "<nota>" no Bootcamp para o aluno "G04 Aluno Ativo"
    Então a nota deve ser salva como 7,5
    E o resultado do aluno deve considerar o valor 7,5

    Exemplos:
      | nota |
      | 7,5  |
      | 7.5  |

  @CT-012 @alta @erro
  Cenário: Aluno reprovado não avança para a Residência
    Dado que o aluno "G04 Aluno Reprovado" tem status "Reprovado" no Bootcamp
    E que estou logado como Gestor da Unidade
    Quando acesso a gestão da Residência
    Então o aluno "G04 Aluno Reprovado" não deve aparecer como apto
    E não deve ser possível encaminhá-lo para a Residência

  # ---------------------------------------------------------------
  # Bootcamp → Ranqueamento
  # ---------------------------------------------------------------

  @CT-013 @alta @feliz
  Cenário: Ranking ordena os alunos pela nota
    Dado que os alunos da turma "Bootcamp G04" têm as notas:
      | aluno       | nota |
      | G04 Aluno A | 7,5  |
      | G04 Aluno B | 9,0  |
      | G04 Aluno C | 8,0  |
    E que estou logado como Gestor da Unidade
    Quando acesso o ranqueamento da turma "Bootcamp G04"
    Então os alunos devem aparecer na ordem:
      | posição | aluno       |
      | 1       | G04 Aluno B |
      | 2       | G04 Aluno C |
      | 3       | G04 Aluno A |

  # ---------------------------------------------------------------
  # Permissões cruzadas
  # ---------------------------------------------------------------

  @CT-014 @alta @erro @permissao
  Cenário: Avaliador força a URL de "Inscrições para avaliação"
    Dado que estou logado como Avaliador
    Quando acesso diretamente a URL da tela "Inscrições para avaliação"
    Então o sistema deve aplicar as permissões do perfil Avaliador
    E não deve permitir ações fora das permitidas para esse perfil

  @CT-015 @alta @erro @permissao
  Cenário: Professor tenta editar dados da inscrição inicial
    Dado que estou logado como Professor
    Quando tento editar os dados da inscrição do aluno "G04 Aluno Ativo"
    Então o sistema deve bloquear a edição
    E os dados da inscrição devem permanecer inalterados

  @CT-016 @alta @erro @permissao
  Esquema do Cenário: Avaliador tenta acessar a gestão da Residência
    Dado que estou logado como Avaliador
    Quando tento acessar a gestão da Residência pelo "<caminho>"
    Então o sistema deve negar o acesso

    Exemplos:
      | caminho |
      | menu    |
      | URL     |

  @CT-017 @alta @erro @permissao
  Cenário: Professor tenta aprovar etapa do Bootcamp
    Dado que estou logado como Professor
    Quando tento aprovar uma etapa do Bootcamp da turma "Bootcamp G04"
    Então o sistema deve bloquear a aprovação
    E a etapa deve permanecer com o status anterior

  @CT-018 @alta @erro @permissao
  Cenário: Logout e botão Voltar não reexibem tela protegida
    Dado que estou logado como Gestor da Unidade
    E que estou na tela de gestão da Residência
    Quando faço logout
    E clico no botão Voltar do navegador
    Então a tela de gestão da Residência não deve ser exibida
    E devo ser redirecionado para a tela de login

  @CT-019 @alta @erro @permissao
  Cenário: Acessar URL protegida sem login
    Dado que não estou logado no sistema
    Quando acesso diretamente a URL de uma tela protegida
    Então devo ser redirecionado para a tela de login
    E nenhum dado da tela protegida deve ser exibido

  # ---------------------------------------------------------------
  # Mensagens e exibição
  # ---------------------------------------------------------------

  @CT-020 @media @erro
  Cenário: Mensagem de acesso negado não expõe dados técnicos
    Dado que estou logado como Avaliador
    Quando tento acessar uma tela que meu perfil não pode ver
    Então devo ver uma mensagem clara de acesso negado
    Mas a mensagem não deve exibir stack trace, código de erro do servidor, nome de tabela ou caminho interno