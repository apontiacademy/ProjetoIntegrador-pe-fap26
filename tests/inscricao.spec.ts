import { test, expect } from './fixtures';
import { gerarCandidato, gerarCpf } from '../utils/dados';

// ATENÇÃO: cada teste que conclui o fluxo cria uma inscrição real no ambiente de testes.
// As mensagens de erro do BDD ainda não foram confirmadas no site: as asserções de texto
// usam expect.soft (não derrubam o teste) até você ajustar para o texto real.

test.describe('@inscricao Formulário de inscrição de candidatos', () => {
  test('BDD01 @smoke @caminho-feliz inscrição concluída com todos os dados válidos', async ({ inscricao }) => {
    const c = gerarCandidato();
    await inscricao.concluir(c);
    await inscricao.listaMostra(c.nome);
  });

  // No site real não há select "Curso": há vaga ("Desenvolvedor Front End React") e turma.
  // Defina com o professor quais vagas existem antes de parametrizar.
  test.fixme('BDD02 @caminho-feliz inscrição em cada vaga disponível', async () => {});

  test('BDD03 @negativo campo obrigatório (CPF) em branco bloqueia o envio', async ({ inscricao }) => {
    await inscricao.preencher(gerarCandidato({ cpf: '' }));
    await inscricao.salvar();

    expect(await inscricao.avancouParaFoto()).toBe(false);
    expect.soft(await inscricao.mensagemVisivel(/obrigat/i)).toBe(true);
  });

  for (const emailInvalido of ['joao.silva.com', 'joao@site', '@dominio.com', 'joao silva@dominio.com']) {
    test(`BDD04 @negativo e-mail inválido "${emailInvalido}"`, async ({ inscricao }) => {
      await inscricao.preencher(gerarCandidato({ email: emailInvalido }));
      await inscricao.salvar();

      expect(await inscricao.avancouParaFoto()).toBe(false);
    });
  }

  test('BDD05 @negativo CPF inválido (111.111.111-11)', async ({ inscricao }) => {
    await inscricao.preencher(gerarCandidato({ cpf: '111.111.111-11' }));
    await inscricao.salvar();

    expect(await inscricao.avancouParaFoto()).toBe(false);
  });

  test('BDD06 @negativo @regra-de-negocio CPF duplicado é bloqueado', async ({ inscricao }) => {
    const cpf = gerarCpf();
    await inscricao.concluir(gerarCandidato({ cpf })); // pré-condição: inscrição já existe

    await inscricao.abrir();
    await inscricao.preencher(gerarCandidato({ cpf }));
    await inscricao.salvar();

    expect(await inscricao.avancouParaFoto()).toBe(false);
  });

  test('BDD07 @borda nome com 151 caracteres é limitado ou recusado', async ({ inscricao }) => {
    await inscricao.nome.fill('A'.repeat(151));
    await inscricao.nome.press('Tab');

    // BDD aceita truncar OU alertar; definir com o PO e deixar uma só asserção.
    const tamanho = (await inscricao.nome.inputValue()).length;
    const alertou = await inscricao.mensagemVisivel(/150 caracteres/i);
    expect(tamanho <= 150 || alertou).toBeTruthy();
  });

  test('BDD08 @borda @concorrencia cliques repetidos geram uma única inscrição', async ({ page, inscricao }) => {
    const envios: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST' && /inscriptions/i.test(r.url())) envios.push(r.url());
    });

    const c = gerarCandidato();
    await inscricao.preencher(c);
    for (let i = 0; i < 3; i++) await inscricao.botaoSalvar.dispatchEvent('click');

    await inscricao.aguardarSalvamento();
    const registros = await inscricao.contarRegistros(c.nome);
    console.log(`Requisições de envio: ${envios.length} | Registros na lista: ${registros}`);

    // soft: se falhar, a checagem seguinte ainda roda e mostramos os dois números
    expect.soft(envios, 'requisições de envio (o botão deveria ficar desabilitado após o 1º clique)').toHaveLength(1);
    expect(registros, 'registros na lista').toBe(1);
  });
});
