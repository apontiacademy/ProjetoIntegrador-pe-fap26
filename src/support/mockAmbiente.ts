
import { BrowserContext } from 'playwright';
import { configAmbiente } from '../data/usuarios';

function renderizarPagina(titulo: string, corpo: string, perfilAtual: string): string {
  const linkGestor =
    perfilAtual === 'Gestor da Unidade'
      ? '<a href="/chamadas-inscricao">Chamadas de Inscrição</a>'
      : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${titulo}</title>
</head>
<body>
  <header>
    <nav>
      <a href="/dashboard">Dashboard</a>
      <a href="/turmas">Turmas</a>
      ${linkGestor}
    </nav>
    <button type="button" id="btn-perfil">Logado como: ${perfilAtual}</button>
    <div id="menu-perfis" style="display:none;">
      <a href="/perfil/professor" role="button">Professor</a>
      <a href="/perfil/gestor" role="button">Gestor da Unidade</a>
    </div>
  </header>
  <main>
    ${corpo}
  </main>
  <script>
    const btnPerfil = document.getElementById('btn-perfil');
    const menuPerfis = document.getElementById('menu-perfis');
    if (btnPerfil && menuPerfis) {
      btnPerfil.addEventListener('click', function () {
        menuPerfis.style.display = 'block';
      });
    }
  </script>
</body>
</html>`;
}

function renderizarFrequencia(turmaId: string, totalAlunos: number): string {
  const linhas = Array.from({ length: totalAlunos }, (_, idx) => {
    const id = idx + 1;
    return `
      <tr>
        <td>Aluno ${id}</td>
        <td>
          <label><input type="radio" name="aluno-${id}" value="presente" /> Presente</label>
          <label><input type="radio" name="aluno-${id}" value="falta" /> Falta</label>
        </td>
      </tr>`;
  }).join('');

  return `
    <h1>Chamada - ${turmaId}</h1>
    <form id="form-chamada" novalidate>
      <table>
        <thead>
          <tr><th>Aluno</th><th>Status</th></tr>
        </thead>
        <tbody>${linhas}</tbody>
      </table>
      <button type="submit">Salvar</button>
    </form>
    <div id="feedback"></div>

    <section>
      <button type="button" id="btn-nova-aula">Adicionar Aula</button>
      <div id="modal-aula" style="display:none;">
        <form id="form-aula" novalidate>
          <label>Data da aula: <input type="date" id="input-data-aula" name="data" /></label>
          <button type="submit">Confirmar</button>
        </form>
      </div>
      <div id="feedback-aula"></div>
      <ul id="lista-aulas"></ul>
    </section>

    <script>
      (function () {
        const chave = 'mock_frequencia_' + ${JSON.stringify(turmaId)};
        const formChamada = document.getElementById('form-chamada');
        const feedback = document.getElementById('feedback');

        try {
          const salvo = JSON.parse(localStorage.getItem(chave) || '{}');
          Object.keys(salvo).forEach(function (nome) {
            const radio = document.querySelector('input[name="' + nome + '"][value="' + salvo[nome] + '"]');
            if (radio) radio.checked = true;
          });
        } catch (e) {}

        formChamada.addEventListener('submit', function (e) {
          e.preventDefault();
          const marcados = formChamada.querySelectorAll('input[type="radio"]:checked');
          if (marcados.length === 0) {
            feedback.setAttribute('role', 'alert');
            feedback.textContent = 'Atenção: selecione a presença ou falta de ao menos um aluno antes de salvar.';
            return;
          }
          const dados = {};
          marcados.forEach(function (input) {
            dados[input.name] = input.value;
          });
          try {
            localStorage.setItem(chave, JSON.stringify(dados));
          } catch (e) {}
          feedback.setAttribute('role', 'status');
          feedback.textContent = 'Frequência salva e atualizada com sucesso!';
        });

        const btnNovaAula = document.getElementById('btn-nova-aula');
        const modalAula = document.getElementById('modal-aula');
        const formAula = document.getElementById('form-aula');
        const inputData = document.getElementById('input-data-aula');
        const feedbackAula = document.getElementById('feedback-aula');
        const listaAulas = document.getElementById('lista-aulas');

        btnNovaAula.addEventListener('click', function () {
          modalAula.style.display = 'block';
        });

        formAula.addEventListener('submit', function (e) {
          e.preventDefault();
          const valor = (inputData.value || '').trim();
          if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(valor) || valor < '2020-01-01') {
            feedbackAula.setAttribute('role', 'alert');
            feedbackAula.textContent = 'Data inválida: informe uma data permitida.';
            return;
          }
          const partes = valor.split('-');
          const dataBr = partes[2] + '/' + partes[1] + '/' + partes[0];
          const li = document.createElement('li');
          li.textContent = 'Aula em ' + dataBr;
          listaAulas.appendChild(li);
          feedbackAula.setAttribute('role', 'status');
          feedbackAula.textContent = 'Aula de ' + dataBr + ' criada com sucesso!';
        });
      })();
    </script>`;
}

export async function instalarMockAmbiente(context: BrowserContext): Promise<void> {
  let perfilAtual = 'Professor';
  const totalAlunos = configAmbiente.totalAlunosEsperado > 0 ? configAmbiente.totalAlunosEsperado : 3;

  await context.route(`${configAmbiente.baseUrl}/**`, async (route) => {
    const { pathname } = new URL(route.request().url());

    if (pathname === '/users/sign_in') {
      const loginHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8" /><title>Login</title></head>
<body>
  <form onsubmit="event.preventDefault(); window.location.href='/dashboard';">
    <input type="email" name="user[email]" />
    <input type="password" name="user[password]" />
    <button type="submit">Entrar</button>
  </form>
</body>
</html>`;
      return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: loginHtml });
    }

    if (pathname === '/perfil/gestor') {
      perfilAtual = 'Gestor da Unidade';
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina('Dashboard', '<h1>Dashboard</h1>', perfilAtual),
      });
    }

    if (pathname === '/perfil/professor') {
      perfilAtual = 'Professor';
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina('Dashboard', '<h1>Dashboard</h1>', perfilAtual),
      });
    }

    if (pathname === '/dashboard' || pathname === '/') {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina('Dashboard', '<h1>Dashboard</h1>', perfilAtual),
      });
    }

    if (pathname === '/chamadas-inscricao') {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Chamadas de Inscrição',
          '<h1>Chamadas de Inscrição</h1><p>Visualização administrativa (somente leitura).</p>',
          perfilAtual
        ),
      });
    }

    if (pathname === '/turmas') {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Turmas',
          `<h1>Turmas</h1>
           <ul>
             <li><a href="/turmas/${configAmbiente.turmaValidaId}">Turma Vinculada</a></li>
             <li><a href="/turmas/${configAmbiente.turmaSemAlunosId}">Turma Sem Alunos</a></li>
           </ul>`,
          perfilAtual
        ),
      });
    }

    if (pathname === `/turmas/${configAmbiente.turmaValidaId}`) {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Turma Vinculada',
          `<h1>Turma Vinculada</h1><a href="/turmas/${configAmbiente.turmaValidaId}/frequencia">Frequência</a>`,
          perfilAtual
        ),
      });
    }

    if (pathname === `/turmas/${configAmbiente.turmaSemAlunosId}`) {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Turma Sem Alunos',
          `<h1>Turma Sem Alunos</h1><a href="/turmas/${configAmbiente.turmaSemAlunosId}/frequencia">Frequência</a>`,
          perfilAtual
        ),
      });
    }

    if (pathname === `/turmas/${configAmbiente.sessaoAulaNaoVinculadaId}/frequencia`) {
      return route.fulfill({
        status: 403,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Acesso negado',
          '<h1>Acesso negado</h1><p>Você não tem permissão para acessar a chamada desta turma.</p>',
          perfilAtual
        ),
      });
    }

    if (pathname === `/turmas/${configAmbiente.turmaSemAlunosId}/frequencia`) {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Chamada',
          '<h1>Chamada</h1><p>Nenhum aluno matriculado disponível para a chamada.</p>',
          perfilAtual
        ),
      });
    }

    if (pathname === `/turmas/${configAmbiente.turmaValidaId}/frequencia`) {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: renderizarPagina(
          'Chamada',
          renderizarFrequencia(configAmbiente.turmaValidaId, totalAlunos),
          perfilAtual
        ),
      });
    }

    return route.fulfill({ status: 204, body: '' });
  });
}
