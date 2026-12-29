import assert from 'node:assert/strict';
import { Page } from 'playwright';
import { configAmbiente } from '../data/usuarios';

export class TurmasPage {
  constructor(private readonly page: Page) {}

  get mensagemSemTurmas() {
    return this.page.getByText(/não há turmas disponíveis|ainda não foi alocado/i);
  }

  get linksTurmas() {
    return this.page.locator(
      'table tbody tr a, main a[href*="/inscription_call_course_units/"], main a[href*="/turmas/"]'
    );
  }

  get botaoAssociarProfessor() {
    return this.page
      .getByRole('button', { name: /adicionar.*professor|novo.*professor|associar|convidar/i })
      .or(this.page.getByRole('link', { name: /adicionar.*professor|associar.*professor/i }))
      .first();
  }

  async acessarAreaTurmas(): Promise<void> {
    const linkTurmas = this.page.getByRole('link', { name: /^Turmas$/i }).first();

    if (await linkTurmas.isVisible()) {
      await linkTurmas.click();
    } else {
      const rota = configAmbiente.useMock
        ? '/turmas'
        : '/inscription_call_course_units';

      await this.page.goto(`${configAmbiente.baseUrl}${rota}`, {
        waitUntil: 'domcontentloaded'
      });
    }

    await this.page.waitForLoadState('domcontentloaded');
  }

  async acessarChamadasInscricaoComoGestor(): Promise<void> {
    await this.page.getByRole('link', { name: /Chamadas de Inscrição/i }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async abrirDetalhesTurma(turmaId = configAmbiente.turmaValidaId): Promise<void> {
    await this.acessarChamadasInscricaoComoGestor();

    // Ambiente real: lista de chamadas -> primeira chamada que tenha turma -> detalhe da turma
    if (!configAmbiente.useMock) {
      const chamadas = this.page.locator('main a[href^="/inscription_calls/"][aria-label="Visualizar"]');
      await chamadas.first().waitFor({ state: 'visible', timeout: 10000 });
      const enderecos = await chamadas.evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));

      // A chamada mais recente pode ainda não ter turmas, então tenta as seguintes
      for (const endereco of enderecos) {
        await this.page.goto(`${configAmbiente.baseUrl}${endereco}`, { waitUntil: 'domcontentloaded' });

        const turma = this.page
          .locator('main a[href^="/inscription_call_course_units/"][aria-label="Visualizar"]')
          .first();
        const temTurma = await turma
          .waitFor({ state: 'visible', timeout: 3000 })
          .then(() => true, () => false);

        if (temTurma) {
          await turma.click();
          await this.page.waitForURL((url) => url.pathname.startsWith('/inscription_call_course_units/'), { timeout: 15000 });
          await this.page.waitForLoadState('domcontentloaded');
          return;
        }
      }

      assert.fail(`Nenhuma das ${enderecos.length} chamadas da primeira página tem turma.`);
    }

    if (turmaId) {
      const linkPorId = this.page.locator(`a[href*="${turmaId}"]`).first();

      if (await linkPorId.isVisible()) {
        await linkPorId.click();
        await this.page.waitForLoadState('domcontentloaded');
        return;
      }
    }

    const primeiraTurma = this.page
      .getByRole('link', { name: /ver|acessar|detalhes|editar|turma/i })
      .first();

    await primeiraTurma.waitFor({ state: 'visible', timeout: 10000 });
    await primeiraTurma.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async acionarAssociacaoProfessor(): Promise<void> {
    await this.botaoAssociarProfessor.waitFor({
      state: 'visible',
      timeout: 10000
    });

    await this.botaoAssociarProfessor.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Vincula o primeiro professor da lista que ainda não está na turma e devolve o nome dele
  async vincularProfessor(): Promise<string> {
    const candidatos = (process.env.PROFESSORES_TESTE || `${configAmbiente.email},Gabriel Freire`)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    await this.page.locator('.multiselect__tags').filter({ hasText: /Digite o Nome ou E-mail/i }).click();
    const busca = this.page.getByRole('textbox', { name: /Digite o Nome ou E-mail/i });
    let nome = '';

    for (const candidato of candidatos) {
      await busca.fill(candidato);
      const opcao = this.page.locator('.multiselect__option').filter({ hasText: candidato }).first();
      const encontrado = await opcao
        .waitFor({ state: 'visible', timeout: 5000 })
        .then(() => true, () => false);
      if (!encontrado) continue; // nome inexistente na busca: tenta o próximo
      const nomeEncontrado = (await opcao.innerText()).split('|')[0].trim();

      if ((await this.linhaProfessor(nomeEncontrado).count()) === 0) {
        nome = nomeEncontrado;
        await opcao.click();
        break;
      }
    }

    assert.ok(nome, 'Nenhum professor de PROFESSORES_TESTE está disponível: não encontrado na busca ou já vinculado.');

    await this.page.getByRole('link', { name: /Confirmar Vínculo/i }).click();
    await this.page.getByRole('link', { name: /Confirmar Vínculo/i }).waitFor({ state: 'hidden', timeout: 10000 });
    return nome;
  }

  linhaProfessor(nome: string) {
    return this.page.locator('main table tbody tr').filter({ hasText: nome }).first();
  }

  async abrirFrequenciaDaTurma(turmaId = configAmbiente.turmaValidaId): Promise<void> {
    // No ambiente real, a chamada da turma válida é aberta pela URL da sessão (mesma rota do CT-11)
    if (
      !configAmbiente.useMock &&
      turmaId === configAmbiente.turmaValidaId &&
      configAmbiente.sessaoAulaVinculadaId
    ) {
      await this.acessarSessaoDiretamentePorUrl(configAmbiente.sessaoAulaVinculadaId);
      await this.page
        .getByRole('button', { name: /Salvar|Registrar Frequência|Gravar/i })
        .first()
        .waitFor({ state: 'visible', timeout: 10000 });
      return;
    }

    assert.ok(turmaId, 'ID da turma não informado. Confira o arquivo .env.');
    await this.acessarAreaTurmas();

    // Compara o ID inteiro no endereço (o ID 12 não pode abrir a turma 123)
    const idNoEndereco = new RegExp(`/${turmaId}(?=[/?#]|$)`);
    const links = this.page.locator('a[href]');
    await this.linksTurmas.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => undefined);

    const enderecos = await links.evaluateAll((itens) => itens.map((a) => a.getAttribute('href') ?? ''));
    const indice = enderecos.findIndex((href) => idNoEndereco.test(href));

    // Sem o link, parar aqui: seguir adiante abriria a chamada de outra turma
    assert.ok(
      indice >= 0,
      `Turma ${turmaId} não encontrada na lista do professor. Confira o ID, o vínculo e a paginação.`
    );

    await links.nth(indice).click();
    await this.page.waitForURL((url) => idNoEndereco.test(url.pathname), { timeout: 15000 });
    await this.page.waitForLoadState('domcontentloaded');

    // Só o conteúdo principal, para não clicar em itens do menu
    const conteudo = this.page.locator('main, [role="main"]').first();
    const nome = /Frequência|Chamada|Presença|Ata de Frequência/i;
    const acessoChamada = conteudo
      .getByRole('link', { name: nome })
      .or(conteudo.getByRole('button', { name: nome }))
      .first();

    await acessoChamada.waitFor({ state: 'visible', timeout: 10000 });
    await acessoChamada.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async acessarSessaoDiretamentePorUrl(sessaoId: string): Promise<void> {
    const rota = configAmbiente.useMock
      ? `/turmas/${sessaoId}/frequencia`
      : `/class_sessions/${sessaoId}/attendance_record`;

    await this.page.goto(`${configAmbiente.baseUrl}${rota}`, {
      waitUntil: 'domcontentloaded'
    });
  }

  async possuiErroFatalServidor(): Promise<boolean> {
    return this.page
      .getByText(/NoMethodError|Internal Server Error|500|We're sorry, but something went wrong/i)
      .isVisible();
  }
}