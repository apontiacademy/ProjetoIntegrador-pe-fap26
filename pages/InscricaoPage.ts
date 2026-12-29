import { Locator, Page, expect } from '@playwright/test';
import { Candidato } from '../utils/dados';
import { gerarFotoPng } from '../utils/foto';

/** Selects em cascata do curso: cada um só carrega opções depois do anterior. */
const ETAPAS_CURSO = [
  { rotulo: 'Escolha o estado', preferida: 'Pernambuco' },
  { rotulo: 'Escolha a unidade de treinamento', preferida: 'Aponti Pernambuco' },
  { rotulo: 'Escolha a formação', preferida: 'Desenvolvedor Front End React' },
  { rotulo: 'Escolha um dos horarios', preferida: '001 - Segunda e Quarta' },
];

/**
 * Page Object do formulário "Adicionar Inscrição" (/inscription_calls/<id>/inscriptions/new).
 * Os selects são vue-multiselect: se o front mudar, ajuste só este arquivo
 * (ideal: pedir data-testid ao time de desenvolvimento).
 */
export class InscricaoPage {
  readonly nome: Locator;
  readonly dataNascimento: Locator;
  readonly cpf: Locator;
  readonly rg: Locator;
  readonly cep: Locator;
  readonly numero: Locator;
  readonly email: Locator;
  readonly telefone: Locator;
  readonly bairro: Locator;
  readonly botaoSalvar: Locator;
  readonly iconeUpload: Locator;
  readonly botaoFoto: Locator;
  ultimoEnvio = 'nenhuma requisição de envio detectada';

  constructor(readonly page: Page) {
    this.nome = page.getByRole('textbox', { name: /^Nome Completo/ });
    this.dataNascimento = page.getByRole('textbox', { name: 'Data de Nascimento' });
    this.cpf = page.getByRole('textbox', { name: 'CPF' });
    this.rg = page.getByRole('textbox', { name: 'RG' });
    this.cep = page.getByRole('textbox', { name: 'CEP' });
    this.numero = page.getByRole('textbox', { name: 'Número' });
    this.email = page.getByRole('textbox', { name: 'E-mail' });
    this.telefone = page.getByRole('textbox', { name: 'Telefone' });
    this.bairro = page.getByRole('textbox', { name: 'Bairro' });
    this.botaoSalvar = page.getByRole('button', { name: 'Salvar' });
    this.iconeUpload = page.locator('.bi.bi-cloud-arrow-up');
    this.botaoFoto = page.getByRole('button', { name: /^Foto de Perfil/ });
  }

  /** Abre direto o formulário "novo" da chamada. */
  async abrir() {
    const lista = process.env.FORM_PATH ?? '/inscription_calls/212/inscriptions';
    await this.page.goto(`${lista}/new`);
    await expect(this.nome).toBeVisible();
  }

  /** Campos de texto (os que os cenários de validação variam). */
  async preencherTextos(c: Candidato) {
    await this.nome.fill(c.nome);
    // digitada tecla a tecla: a máscara/validação do campo reage a cada caractere
    await this.dataNascimento.click();
    await this.dataNascimento.pressSequentially(c.dataNascimento, { delay: 60 });
    await this.dataNascimento.press('Tab');
    await this.cpf.fill(c.cpf);
    await this.rg.fill(c.rg);
    await this.cep.fill(c.cep);
    await this.buscarCep();
    await this.selecionarCidade();
    await this.numero.fill(c.numero);
    await this.email.fill(c.email);
    await this.telefone.fill(c.telefone);
  }

  /** Clica na lupa do CEP e espera o bairro ser preenchido; se demorar, tenta mais uma vez. */
  private async buscarCep() {
    const lupa = this.page.locator('.bi.bi-search');
    await lupa.click();
    try {
      await expect(this.bairro).not.toHaveValue('', { timeout: 20_000 });
    } catch {
      await lupa.click(); // o serviço de CEP pode estar lento: nova tentativa
      await expect(this.bairro, 'A busca do CEP não preencheu o endereço').not.toHaveValue('', { timeout: 30_000 });
    }
  }

  /** Cidade: se a busca do CEP não preencheu, escolhe Camaragibe (cidade do CEP de teste) ou a 1ª opção. */
  private async selecionarCidade() {
    const ms = await this.localizarSelect('Cidade');
    if ((await ms.locator('.multiselect__single').count()) > 0) return;
    await this.fecharListasAbertas();
    await ms.locator('.multiselect__tags').click();
    const opcoes = ms.locator('.multiselect__option:not(.multiselect__option--disabled)');
    await expect(opcoes.first()).toBeVisible({ timeout: 15_000 });
    const preferida = opcoes.filter({ hasText: 'Camaragibe' }).first();
    if ((await preferida.count()) > 0) await preferida.click();
    else await opcoes.first().click();
    await this.fecharListasAbertas();
  }

  /** Escolhe a 1ª opção de cada vue-multiselect ainda vazio (repetir cobre os campos dependentes). */
  private async preencherSelects() {
    const p = this.page;
    const total = await p.locator('.multiselect').count();
    for (let i = 0; i < total; i++) {
      const ms = p.locator('.multiselect').nth(i);
      if (!(await ms.isVisible())) continue;
      if (await this.ehDaCascata(ms)) continue; // estado/unidade/formação/horário: tratados à parte
      // já tem valor (single) ou tags (múltiplo)?
      if ((await ms.locator('.multiselect__single, .multiselect__tag').count()) > 0) continue;

      await this.fecharListasAbertas(); // evita uma lista aberta cobrir este campo
      await ms.locator('.multiselect__tags').scrollIntoViewIfNeeded();
      await ms.locator('.multiselect__tags').click();

      const opcao = ms
        .locator('.multiselect__option:not(.multiselect__option--disabled)')
        .first();
      if (await opcao.isVisible({ timeout: 1500 }).catch(() => false)) {
        await opcao.click();
      }
      await this.fecharListasAbertas();
    }
  }

  /** Fecha qualquer lista de select que tenha ficado aberta. */
  private async fecharListasAbertas() {
    const p = this.page;
    const aberta = p.locator('.multiselect--active');
    if ((await aberta.count()) === 0) return;
    await p.keyboard.press('Escape');
    if ((await aberta.count()) > 0) {
      // plano B: tira o foco clicando num texto neutro da página
      await p.getByRole('heading').first().click({ timeout: 2000 }).catch(() => {});
    }
  }

  /** Texto do bloco (rótulo + select) a que este multiselect pertence. */
  private async rotuloDe(ms: Locator) {
    return ms.evaluate((el) => {
      let n: Element = el;
      while (n.parentElement && n.parentElement.querySelectorAll('.multiselect').length === 1) {
        n = n.parentElement;
      }
      return (n as HTMLElement).innerText || '';
    });
  }

  private async ehDaCascata(ms: Locator) {
    const rotulo = (await this.rotuloDe(ms)).toLowerCase();
    return ETAPAS_CURSO.some((e) => rotulo.includes(e.rotulo.toLowerCase()));
  }

  /** Acha o multiselect pelo rótulo (espera até 15s, pois o campo pode aparecer depois). */
  private async localizarSelect(rotulo: string) {
    for (let tentativa = 0; tentativa < 15; tentativa++) {
      const total = await this.page.locator('.multiselect').count();
      for (let i = 0; i < total; i++) {
        const ms = this.page.locator('.multiselect').nth(i);
        const texto = (await this.rotuloDe(ms)).toLowerCase();
        if (texto.includes(rotulo.toLowerCase())) return ms;
      }
      await this.page.waitForTimeout(1000);
    }
    throw new Error(`Select "${rotulo}" não apareceu na tela.`);
  }

  /** Estado -> unidade -> formação -> horário, esperando as opções carregarem em cada etapa. */
  private async selecionarCurso() {
    for (const etapa of ETAPAS_CURSO) {
      const ms = await this.localizarSelect(etapa.rotulo);
      await ms.scrollIntoViewIfNeeded();
      if ((await ms.locator('.multiselect__single, .multiselect__tag').count()) > 0) continue;

      await this.fecharListasAbertas();
      await ms.locator('.multiselect__tags').click();

      const opcoes = ms.locator('.multiselect__option:not(.multiselect__option--disabled)');
      // as opções chegam do servidor depois da escolha anterior: espera até 15s
      await expect(
        opcoes.first(),
        `Nenhuma opção apareceu em "${etapa.rotulo}" (a etapa anterior foi escolhida?)`
      ).toBeVisible({ timeout: 15_000 });

      const preferida = opcoes.filter({ hasText: etapa.preferida }).first();
      if ((await preferida.count()) > 0) await preferida.click();
      else await opcoes.first().click();

      await expect(ms.locator('.multiselect__single, .multiselect__tag').first()).toBeVisible();
      await this.fecharListasAbertas();
    }
  }

  private async preencherInstituicao() {
    const inst = this.page.getByRole('textbox', { name: 'Nome da Instituição que' });
    if (await inst.isVisible().catch(() => false)) await inst.fill('Frei Caneca');
  }

  private async marcarRadios() {
    for (const id of [
      '#inscription_family_income_up_to_1',
      '#inscription_has_dev_experience_true',
      '#inscription_has_computer_and_internet_access_true',
    ]) {
      const radio = this.page.locator(id);
      if ((await radio.count()) > 0) await radio.check();
    }
  }

  /** Selects, radios e demais campos obrigatórios. */
  async preencherDemaisCampos() {
    await this.preencherSelects();
    await this.preencherInstituicao();
    await this.marcarRadios();
    await this.preencherSelects(); // campos que apareceram depois das respostas
    await this.preencherInstituicao();
    await this.selecionarCurso(); // estado, unidade, formação e horário (em cascata)
    await this.preencherSelects();
  }

  /** Preenche o formulário todo. A foto de perfil é obrigatória na chamada 212: por padrão é enviada. */
  async preencher(c: Candidato, opcoes: { comFoto?: boolean } = {}) {
    await this.preencherTextos(c);
    await this.preencherDemaisCampos();
    if (opcoes.comFoto ?? true) await this.anexarFoto();
  }

  /** Clica em "Salvar". */
  async salvar() {
    const envio = this.page
      .waitForResponse(
        (r) => ['POST', 'PUT', 'PATCH'].includes(r.request().method()) && /inscription/i.test(r.url()),
        { timeout: 5000 }
      )
      .catch(() => null);
    await this.botaoSalvar.click();
    const r = await envio;
    this.ultimoEnvio = r
      ? `${r.request().method()} ${r.url()} -> HTTP ${r.status()}`
      : 'nenhuma requisição de envio detectada (provável validação no navegador)';
    console.log('Envio:', this.ultimoEnvio);
  }

  /** Gera uma foto aleatória (PNG novo a cada chamada) e a seleciona no campo "Foto de Perfil" (sem salvar). */
  async anexarFoto() {
    const arquivo = { name: 'foto-perfil.png', mimeType: 'image/png', buffer: gerarFotoPng() };
    const p = this.page;

    // Caminho 1 (mais confiável): enviar direto ao <input type="file">, mesmo escondido.
    const input = p
      .locator('input[type="file"][accept*="image"], input[type="file"][accept*="png"], input[type="file"][accept*="jpg"]')
      .or(p.locator('input[type="file"]'))
      .first();

    if ((await input.count()) > 0) {
      await input.setInputFiles(arquivo);
    } else {
      // Caminho 2: clicar na área da foto e responder ao seletor de arquivos do navegador.
      const area = p.getByText('Clique para selecionar a foto').or(this.botaoFoto).first();
      await area.scrollIntoViewIfNeeded();
      const [seletor] = await Promise.all([p.waitForEvent('filechooser', { timeout: 10_000 }), area.click()]);
      await seletor.setFiles(arquivo);
    }

    await expect(
      p.locator('.file-preview-field__name'),
      'A foto não apareceu na prévia depois do envio'
    ).toHaveText('foto-perfil.png', { timeout: 15_000 });
  }

  /** Salvou de verdade? Depois do Salvar, o site sai da tela "/new". */
  async aguardarSalvamento() {
    try {
      // Salvou = saiu da tela "/new" OU apareceu a mensagem de sucesso do site.
      // (waitForFunction não depende do evento "load", que falhou quando o redirecionamento era rápido.)
      await this.page.waitForFunction(
        () => !location.pathname.endsWith('/new') || /criado com sucesso/i.test(document.body.innerText),
        undefined,
        { timeout: 20_000 }
      );
    } catch {
      await this.page.screenshot({ path: 'evidencias/nao-salvou.png', fullPage: true });
      const avisos = await this.page
        .locator('.invalid-feedback, .invalid-tooltip, .text-danger, .alert-danger, [role="alert"], .field_with_errors')
        .allInnerTexts();
      const invalidos = await this.page
        .locator('.is-invalid, [aria-invalid="true"], :invalid')
        .evaluateAll((els) =>
          els.map((e) => e.getAttribute('name') || e.id || e.getAttribute('aria-label') || e.tagName)
        );
      throw new Error(
        `A inscrição não foi salva (continua em ${this.page.url()}).\n` +
          `Envio: ${this.ultimoEnvio}\n` +
          `Campos inválidos: ${invalidos.join(', ') || '(nenhum marcado)'}\n` +
          `Avisos: ${avisos.map((t) => t.trim()).filter(Boolean).join(' | ') || '(nenhum)'}\n` +
          'Veja evidencias/nao-salvou.png'
      );
    }
    await this.page.waitForLoadState('networkidle');
  }

  /** Fluxo completo (feliz): preenche, salva e confirma que salvou. */
  async concluir(c: Candidato, opcoes: { comFoto?: boolean } = {}) {
    await this.preencher(c, opcoes);
    await this.salvar();
    await this.aguardarSalvamento();
    await this.page.screenshot({ path: 'evidencias/final.png', fullPage: true });
  }

  /** O formulário foi salvo (saiu da tela "/new")? Usado nos testes negativos. */
  async avancouParaFoto() {
    return this.page
      .waitForURL((url) => !url.pathname.endsWith('/new'), { timeout: 4000 })
      .then(() => true)
      .catch(() => false);
  }

  /**
   * Digita só a data de nascimento e informa se o site a aceitou (true) ou
   * mostrou o aviso de idade mínima (false). Não salva nada.
   */
  async dataNascimentoAceita(data: string) {
    await this.dataNascimento.click();
    await this.dataNascimento.press('Control+A');
    await this.dataNascimento.press('Backspace');
    await this.dataNascimento.pressSequentially(data, { delay: 40 });
    await this.dataNascimento.press('Tab');
    await this.page.waitForTimeout(500);
    return !(await this.mensagemVisivel(/idade m[ií]nima/i));
  }

  /** Há na tela um texto que combine com o padrão? (para mensagens de erro ainda não confirmadas) */
  async mensagemVisivel(padrao: RegExp) {
    return this.page.getByText(padrao).first().isVisible({ timeout: 2000 }).catch(() => false);
  }

  /** Quantos registros com esse nome existem na lista da chamada (linhas da tabela; se não houver tabela, ocorrências do texto). */
  async contarRegistros(nome: string) {
    await this.page.goto(process.env.FORM_PATH ?? '/inscription_calls/212/inscriptions');
    await this.page.waitForLoadState('networkidle');
    const linhas = await this.page.locator('tr', { hasText: nome }).count();
    if (linhas > 0) return linhas;
    return this.page.getByText(nome).count();
  }

  async listaMostra(nome: string) {
    await this.page.goto(process.env.FORM_PATH ?? '/inscription_calls/212/inscriptions');
    await expect(this.page.getByText(nome).first()).toBeVisible();
  }
}
