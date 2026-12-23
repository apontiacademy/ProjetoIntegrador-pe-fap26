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

    // Ambiente real: lista de chamadas -> detalhe da chamada -> detalhe da turma
    if (!configAmbiente.useMock) {
      for (const destino of ['/inscription_calls/', '/inscription_call_course_units/']) {
        await this.page
          .locator(`main a[href^="${destino}"][aria-label="Visualizar"]`)
          .first()
          .click({ timeout: 10000 });
        await this.page.waitForURL((url) => url.pathname.startsWith(destino), { timeout: 15000 });
        await this.page.waitForLoadState('domcontentloaded');
      }
      return;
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

    await this.acessarAreaTurmas();

    if (turmaId) {
      const linkPorId = this.page.locator(`a[href*="${turmaId}"]`).first();

      if (await linkPorId.isVisible()) {
        await linkPorId.click();
        await this.page.waitForLoadState('domcontentloaded');
      }
    }

    const acessoChamada = this.page
      .getByRole('link', { name: /Frequência|Chamada|Presença|Ata de Frequência/i })
      .or(
        this.page.getByRole('button', {
          name: /Frequência|Chamada|Presença|Ata de Frequência/i
        })
      )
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