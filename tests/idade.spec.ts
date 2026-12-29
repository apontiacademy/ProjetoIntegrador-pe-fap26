import { test, expect } from './fixtures';

/** Formata uma data como DD/MM/AAAA. */
function formatar(d: Date) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** Nascimento de quem faz 18 anos hoje (+ deslocamento em dias). */
function nascimentoComDezoitoAnos(deslocamentoDias = 0) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  d.setDate(d.getDate() + deslocamentoDias);
  return formatar(d);
}

// Regra do BDD/edital: idade mínima de 18 anos. Não salva nada: só digita a data.
test.describe('@idade Limite de idade mínima (18 anos)', () => {
  test('BDD12 @borda quem faz 18 anos hoje é aceito', async ({ inscricao }) => {
    expect(await inscricao.dataNascimentoAceita(nascimentoComDezoitoAnos(0))).toBe(true);
  });

  test('BDD13 @borda quem faz 18 anos amanhã (17 anos e 364 dias) é recusado', async ({ inscricao }) => {
    expect(await inscricao.dataNascimentoAceita(nascimentoComDezoitoAnos(1))).toBe(false);
  });

  test('BDD14 @borda adulto com 36 anos (27/01/1990) é aceito', async ({ inscricao }) => {
    // Hoje FALHA na chamada 212: o site recusa nascidos depois de 1981 (possível bug).
    expect(await inscricao.dataNascimentoAceita('27/01/1990')).toBe(true);
  });

  test('BDD15 @borda menor de idade (10 anos) é recusado', async ({ inscricao }) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 10);
    expect(await inscricao.dataNascimentoAceita(formatar(d))).toBe(false);
  });

  // Diagnóstico: descobre o limite exato do site. Nunca falha, só imprime a tabela.
  test('DIAGNÓSTICO @diagnostico quais datas o site aceita', async ({ inscricao }) => {
    const datas = [
      '15/03/1975', '15/03/1980', '15/06/1981', '31/12/1981',
      '01/01/1982', '15/06/1982', '15/03/1985', '27/01/1990',
      '15/03/2000', '15/03/2005', nascimentoComDezoitoAnos(0),
    ];
    const resultado: Record<string, string> = {};
    for (const data of datas) {
      resultado[data] = (await inscricao.dataNascimentoAceita(data)) ? 'aceita' : 'RECUSA';
    }
    console.table(resultado);
  });

  // Busca binária: acha o último nascimento que o site aceita e o primeiro que recusa.
  // Partimos do diagnóstico: 15/06/1982 aceita e 15/03/1985 recusa. Nunca falha, só imprime.
  test('LIMITE @limite descobre a data de corte exata do site', async ({ inscricao }) => {
    test.setTimeout(10 * 60_000);
    const paraData = (br: string) => {
      const [dd, mm, aaaa] = br.split('/').map(Number);
      return new Date(aaaa, mm - 1, dd);
    };
    const DIA = 24 * 60 * 60 * 1000;

    let aceito = paraData('15/06/1982');
    let recusado = paraData('15/03/1985');
    let passos = 0;
    while (Math.round((recusado.getTime() - aceito.getTime()) / DIA) > 1) {
      const meio = new Date(aceito.getTime() + Math.floor((recusado.getTime() - aceito.getTime()) / DIA / 2) * DIA);
      if (await inscricao.dataNascimentoAceita(formatar(meio))) aceito = meio;
      else recusado = meio;
      passos++;
    }

    const referencia = new Date(aceito);
    referencia.setFullYear(referencia.getFullYear() + 18);
    console.log(`Último nascimento ACEITO:    ${formatar(aceito)}`);
    console.log(`Primeiro nascimento RECUSADO: ${formatar(recusado)}`);
    console.log(`Data de referência estimada (corte + 18 anos): ${formatar(referencia)}  [${passos} tentativas]`);
  });
});
