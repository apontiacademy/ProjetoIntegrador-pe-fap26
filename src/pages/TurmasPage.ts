import { Page } from 'playwright';
import { dadosTeste } from '../data/usuarios';

export class TurmasPage {
  constructor(private page: Page) {}

  async acessarMenuTurmas() {
    await this.page.getByRole('link', { name: /Turmas/i }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async abrirFrequenciaDaTurma(turmaId: string = dadosTeste.turmaValidaId) {
    await this.acessarMenuTurmas();
    const linkTurma = this.page.locator(`a[href*="${turmaId}"]`).first();
    if (await linkTurma.isVisible()) {
      await linkTurma.click();
    } else {
      await this.page.getByRole('link', { name: /Frequência|Chamada/i }).first().click();
    }
    await this.page.waitForLoadState('networkidle');
  }

  async acessarTurmaDiretamentePorUrl(turmaId: string) {
    await this.page.goto(`${dadosTeste.baseUrl}/turmas/${turmaId}/frequencia`);
    await this.page.waitForLoadState('networkidle');
  }

  async acessarChamadasInscricaoComoGestor() {
    await this.page.getByRole('link', { name: /Chamadas de Inscrição/i }).click();
    await this.page.waitForLoadState('networkidle');
  }
}