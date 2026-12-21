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
      await linkPorSeguranca(linkTurmas);
    } else {
      const rota = configAmbiente.useMock ? '/turmas' : '/inscription_call_course_units';
      await this.page.goto(`${configAmbiente.baseUrl}${rota}`, { waitUntil: 'domcontentloaded' });
    }
    await this.page.waitForLoadState('domcontentloaded');
  }

  async acessarChamadasInscricaoComoGestor(): Promise<void> {
    await this.page.getByRole('link', { name: /Chamadas de Inscrição/i }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async abrirDetalhesTurma(turmaId = configAmbiente.turmaValidaId): Promise<void> {
    await this.acessarChamadasInscricaoComoGestor();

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
    await this.botaoAssociarProfessor.waitFor({ state: 'visible', timeout: 10000 });
    await this.botaoAssociarProfessor.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async abrirFrequenciaDaTurma(turmaId = configAmbiente.turmaValidaId): Promise<void> {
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
      .or(this.page.getByRole('button', { name: /Frequência|Chamada|Presença|Ata de Frequência/i }))
      .first();
    await acessoChamada.waitFor({ state: 'visible', timeout: 10000 });
    await acessoChamada.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async acessarTurmaDiretamentePorUrl(turmaId: string): Promise<void> {
    const rota = configAmbiente.useMock
      ? `/turmas/${turmaId}/frequencia`
      : `/class_sessions/${turmaId}/attendance_record`;
    await this.page.goto(`${configAmbiente.baseUrl}${rota}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async possuiErroFatalServidor(): Promise<boolean> {
    return this.page
      .getByText(/NoMethodError|Internal Server Error|500|We're sorry, but something went wrong/i)
      .isVisible();
  }
}

async function linkPorSeguranca(locator: ReturnType<Page['locator']>): Promise<void> {
  await locator.click();
}