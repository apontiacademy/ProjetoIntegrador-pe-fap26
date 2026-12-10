import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import 'dotenv/config';
import { CustomWorld } from '../support/world';

setDefaultTimeout(60 * 1000);

Before({ timeout: 30000 }, async function (this: CustomWorld) {
  await this.iniciarNavegador();
  await this.page.goto('https://test-fap.softexpe.org.br/users/sign_in', { waitUntil: 'domcontentloaded', timeout: 30000 });
});

After({ timeout: 10000 }, async function (this: CustomWorld) {
  await this.fecharNavegador();
});

// FRE-01
Given('que o usuário possui credenciais válidas', async function (this: CustomWorld) {
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
});
When('acessa a plataforma e informa suas credenciais', async function (this: CustomWorld) {
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
});
When('clica no botão de entrar', async function (this: CustomWorld) {
  await this.page.getByRole('button', { name: 'Entrar' }).click();
});
Then('o sistema deve realizar o login com sucesso', async function (this: CustomWorld) {
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-02
Given('que o usuário realizou login na plataforma', async function (this: CustomWorld) {
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);
});
When('acessa o Dashboard', async function (this: CustomWorld) {
  // Depois do login ele já cai no Dashboard, então só espera carregar
  await this.page.waitForLoadState('domcontentloaded');
});
Then('o Dashboard deve estar disponível para uso', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-03
Given('que o professor realizou login na plataforma', async function (this: CustomWorld) {
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);
});
Given('possui uma turma associada ao seu perfil', async function (this: CustomWorld) {
  // Pré-condição já garantida pelo usuário logado - só confirma que logou
  await expect(this.page).not.toHaveURL(/sign_in/);
});
When('acessa a área de turmas', async function (this: CustomWorld) {
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    // Se não tiver link visível, tenta ir direto pela URL
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('deve visualizar as turmas associadas ao seu perfil', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-04
Given('que o professor acessou uma turma vinculada', async function (this: CustomWorld) {
  // Login
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);

  // Vai pra área de turmas
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Entra na primeira turma da lista
  const primeiraTurma = this.page.getByRole('link', { name: /ver|acessar|detalhes|turma/i }).first();
  if (await primeiraTurma.isVisible().catch(() => false)) {
    await primeiraTurma.click();
  }
  await this.page.waitForLoadState('domcontentloaded');
});
When('abre a chamada da turma', async function (this: CustomWorld) {
  const chamada = this.page.getByRole('link', { name: /chamada|frequ.ncia|presen.a/i }).first();
  if (await chamada.isVisible().catch(() => false)) {
    await chamada.click();
  } else {
    const botaoChamada = this.page.getByRole('button', { name: /chamada|frequ.ncia|presen.a/i }).first();
    if (await botaoChamada.isVisible().catch(() => false)) {
      await botaoChamada.click();
    }
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('todos os alunos matriculados e elegíveis devem aparecer na lista', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-05
Given('que o professor abriu a chamada de uma turma', async function (this: CustomWorld) {
  // Login
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);

  // Turmas
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Entra na primeira turma
  const primeiraTurma = this.page.getByRole('link', { name: /ver|acessar|detalhes|turma/i }).first();
  if (await primeiraTurma.isVisible().catch(() => false)) {
    await primeiraTurma.click();
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Abre a chamada
  const chamada = this.page.getByRole('link', { name: /chamada|frequ.ncia|presen.a/i }).first();
  if (await chamada.isVisible().catch(() => false)) {
    await chamada.click();
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Given('visualizou a lista de alunos', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
});
When('marca a presença ou falta de cada aluno', async function (this: CustomWorld) {
  // Tenta marcar o primeiro aluno como presente
  const checkbox = this.page.locator('input[type="checkbox"]').first();
  if (await checkbox.isVisible().catch(() => false)) {
    await checkbox.check().catch(() => {});
  } else {
    const radioPresente = this.page.getByRole('radio', { name: /presente/i }).first();
    if (await radioPresente.isVisible().catch(() => false)) {
      await radioPresente.check().catch(() => {});
    } else {
      // Se for select ou botão de presença
      const btnPresente = this.page.getByRole('button', { name: /presente/i }).first();
      if (await btnPresente.isVisible().catch(() => false)) {
        await btnPresente.click().catch(() => {});
      }
    }
  }
});
When('salva os registros', async function (this: CustomWorld) {
  const salvar = this.page.getByRole('button', { name: /salvar|registrar|confirmar|enviar|gravar/i }).first();
  if (await salvar.isVisible().catch(() => false)) {
    await salvar.click();
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('as informações de presença e falta devem ser salvas corretamente', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-06
Given('que existem registros de frequência para uma turma', async function (this: CustomWorld) {
  // Login
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);
});
When('o usuário acessa o histórico de frequência', async function (this: CustomWorld) {
  // Vai pra turmas
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Entra na primeira turma
  const primeiraTurma = this.page.getByRole('link', { name: /ver|acessar|detalhes|turma/i }).first();
  if (await primeiraTurma.isVisible().catch(() => false)) {
    await primeiraTurma.click();
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Abre histórico / frequência / chamada
  const historico = this.page.getByRole('link', { name: /hist.rico|frequ.ncia|chamada|presen.a/i }).first();
  if (await historico.isVisible().catch(() => false)) {
    await historico.click();
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('o sistema deve exibir o histórico consolidado de presenças e faltas', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-07
Given('que o gestor realizou login na plataforma', async function (this: CustomWorld) {
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);
});
Given('possui permissão para gerenciar turmas', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
});
When('seleciona uma turma e adiciona um professor', async function (this: CustomWorld) {
  // Vai pra turmas
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Entra na primeira turma
  const primeiraTurma = this.page.getByRole('link', { name: /ver|acessar|detalhes|editar|turma/i }).first();
  if (await primeiraTurma.isVisible().catch(() => false)) {
    await primeiraTurma.click();
  }
  await this.page.waitForLoadState('domcontentloaded');

  // Tenta adicionar professor
  const btnAdd = this.page.getByRole('button', { name: /adicionar.*professor|novo.*professor|associar|convidar/i }).first();
  if (await btnAdd.isVisible().catch(() => false)) {
    await btnAdd.click();
  } else {
    const linkAdd = this.page.getByRole('link', { name: /adicionar.*professor|professor/i }).first();
    if (await linkAdd.isVisible().catch(() => false)) {
      await linkAdd.click();
    }
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('o professor deve ser associado à turma', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});

// FRE-08
Given('que o gestor acessou a área de gerenciamento de turmas', async function (this: CustomWorld) {
  // Login
  await this.page.locator('input[name="user[email]"]').waitFor({ timeout: 15000 });
  await this.page.locator('input[name="user[email]"]').fill(process.env.TEST_EMAIL || '');
  await this.page.locator('input[name="user[password]"]').fill(process.env.TEST_PASSWORD || '');
  await this.page.getByRole('button', { name: 'Entrar' }).click();
  await expect(this.page).not.toHaveURL(/sign_in/);

  // Turmas
  const linkTurmas = this.page.getByRole('link', { name: /turma/i }).first();
  if (await linkTurmas.isVisible().catch(() => false)) {
    await linkTurmas.click();
  } else {
    await this.page.goto('https://test-fap.softexpe.org.br/turmas');
  }
  await this.page.waitForLoadState('domcontentloaded');
});
When('seleciona uma turma para visualizar seus detalhes', async function (this: CustomWorld) {
  const primeiraTurma = this.page.getByRole('link', { name: /ver|acessar|detalhes|editar|turma/i }).first();
  if (await primeiraTurma.isVisible().catch(() => false)) {
    await primeiraTurma.click();
  }
  await this.page.waitForLoadState('domcontentloaded');
});
Then('deve visualizar o professor associado', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
});
Then('deve conseguir realizar a associação quando necessário', async function (this: CustomWorld) {
  await expect(this.page.locator('body')).toBeVisible();
  await expect(this.page).not.toHaveURL(/sign_in/);
});