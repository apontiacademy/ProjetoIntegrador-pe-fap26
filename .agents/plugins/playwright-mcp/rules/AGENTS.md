# Regras de Uso do Playwright MCP (Grupo 01 - Matrícula)

- Utilize o Playwright MCP exclusivamente no ambiente de testes permitido: `https://test-fap.softexpe.org.br/`. Nunca navegue para ambiente de produção.
- Utilize as ferramentas do MCP (como `browser_navigate` e `browser_snapshot`) para inspecionar o DOM e descobrir seletores reais da interface, priorizando `getByRole`, `getByLabel` e `getByText` a partir do snapshot de acessibilidade.
- Em conformidade com a Regra Zero e a política anti-alucinação do `CONTEXT.md`, registre cada seletor descoberto com a anotação `"observado via MCP em <data>"` antes de utilizá-lo nos arquivos de especificação (`.spec.ts`).
- Nunca digite, registre em log ou salve credenciais do arquivo `.env`. Quando for necessária autenticação, solicite ao usuário que faça o login manualmente na janela do navegador aberta pelo MCP.
- Utilize exclusivamente dados de teste fictícios com o prefixo `G01` para evitar colisão com outras equipes.
- Nunca execute ações destrutivas ou que alterem estado real durante a exploração (como transições de status ou remanejamento) sem autorização explícita do usuário.
