import { expect, test } from './fixtures';

test('CT-02 | Cadastrar empresa, responsável e residência', async () => {
  test.fixme(true, 'Faltam os campos obrigatórios confirmados e os dados de homologação para salvar e consultar o cadastro.');
});

test('CT-03 | Salvar com campo obrigatório da empresa vazio', async () => {
  test.fixme(true, 'Confirmar qual campo é obrigatório e como o formulário indica que o cadastro foi bloqueado.');
});

test('CT-04 | Validar o formato de CNPJ, CPF e e-mail', async () => {
  test.fixme(true, 'Confirmar quando a validação acontece e como identificar a rejeição de cada campo.');
});

test('CT-05 | Adicionar dois projetos à mesma empresa no formulário', async ({ formulario }) => {
  const nomeEmpresa = 'Empresa fictícia de testes';
  const primeiroTitulo = 'Projeto de automação';
  const segundoTitulo = 'Projeto de acessibilidade';

  await formulario.nomeEmpresa.fill(nomeEmpresa);
  await formulario.preencherProjeto(primeiroTitulo, 2);
  await formulario.adicionarProjeto();
  await expect(formulario.titulosProjeto).toHaveCount(2);
  await formulario.preencherProjeto(segundoTitulo, 3, 1);

  await expect(formulario.nomeEmpresa).toHaveValue(nomeEmpresa);
  await expect(formulario.tituloProjeto(0)).toHaveValue(primeiroTitulo);
  await expect(formulario.vagasProjeto(0)).toHaveValue('2');
  await expect(formulario.tituloProjeto(1)).toHaveValue(segundoTitulo);
  await expect(formulario.vagasProjeto(1)).toHaveValue('3');
});

test('CT-06 | Reutilizar o e-mail do responsável da empresa no projeto', async ({ formulario }) => {
  const email = 'responsavel@example.org';
  await formulario.emailResponsavelEmpresa.fill(email);
  await formulario.reutilizarContatosDaEmpresa();
  await expect(formulario.emailResponsavelProjeto()).toHaveValue(email);
});

test('CT-09 | Validar quantidade de vagas inválida', async () => {
  test.fixme(true, 'Confirmar a faixa de vagas permitida e como o formulário sinaliza um valor inválido.');
});
