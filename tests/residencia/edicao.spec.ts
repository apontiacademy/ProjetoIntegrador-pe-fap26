import { FormularioResidenciaPage } from '../pages/FormularioResidenciaPage';
import { expect, test } from './fixtures';

test('CT-08 | abrir para edição a residência escolhida na listagem', async ({ residencias, page }) => {
  const titulo = process.env.FAP_RESIDENCIA_TITULO?.trim();
  if (!titulo) {
    test.skip(true, 'Informe FAP_RESIDENCIA_TITULO com o título de uma residência da chamada.');
    return;
  }

  await residencias.pesquisar(titulo);
  await residencias.abrirEdicao(titulo);

  const formulario = new FormularioResidenciaPage(page);
  await expect(formulario.tituloProjeto()).toHaveValue(titulo);
});

test('CT-08 | salvar uma alteração e conferir o valor ao reabrir a residência', () => {
  test.fixme(true, 'Pendente de um cadastro descartável para edição e da confirmação do fluxo de salvamento.');
});
