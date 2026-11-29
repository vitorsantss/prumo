# Prumo

Prumo é uma plataforma pessoal pra conduzir tarefas de software com IA em etapas, cada uma com um portão (gate) antes da próxima:

```
Issue → Research → SPEC → PLAN → Código → Review (risco) → Entrega
```

**Site e documentação:** https://prumo-docs.pages.dev · em estudo, ainda não pronto pra uso.

O Prumo conduz tarefas de software, uma de cada vez, sobre um repositório seu, novo ou existente. O que ele produz é o diff de cada tarefa e o rastro de como chegou nele.

A ideia: decidir sem IA sempre que der (regras, heurísticas), usar IA só onde o trabalho é aberto, medir os tokens de cada etapa e nunca deixar código arriscado passar sem revisão humana.

## Por que "Prumo"

> História do nome em breve (ver issue "Contar a história do nome").

## Estado

Esqueleto do C1 rodando com IA de verdade: uma CLI em Go que lê o `pipeline.yml`, executa as etapas de uma tarefa com um gate manual e grava o rastro de cada etapa (ADR-0007). A primeira tarefa real, da Rinha de Backend, passou de ponta a ponta com o Claude Code.

## Como rodar

Precisa do [Go](https://go.dev/dl/) 1.24 ou mais novo.

```sh
go build -o prumo ./cmd/prumo
./prumo validar exemplos/pipeline.yml
./prumo executar --pipeline exemplos/pipeline.yml --tarefa exemplos/rinha-2024q1/1-transacao-e-extrato.md
```

Por padrão as etapas de IA usam o **executor dublê**, que responde sem IA, pra testar o fluxo de graça. Pra usar o Claude Code (pago, ADR-0005), passe `--executor claude`. O caminho livre, com agente e modelo abertos, é a issue #13.

No gate de cada etapa manual você escolhe: aprovar, pedir ajuste (a etapa roda de novo com o seu comentário) ou refazer. Tudo fica em `~/.local/share/prumo/<workspace>/tasks/<id>/` (ou em `$PRUMO_HOME`): a tarefa, a saída de cada etapa, o `etapa.json` com o que foi lido, escrito, tokens, voltas do agente e tempo, o `usage.jsonl` com uma linha por modelo em cada tentativa de IA (entrada com cache, leitura e criação de cache, saída e custo; `prumo.custo_base: list` quer dizer preço de tabela, não o que foi pago) e o `tarefa.json` com o resumo.

### Rodar com IA, passo a passo

Precisa do Claude Code instalado e com login feito. O uso entra na sua conta.

Linux ou macOS:

```sh
go build -o prumo ./cmd/prumo
PRUMO_HOME="$HOME/prumo-teste" ./prumo executar --pipeline exemplos/pipeline.yml --tarefa exemplos/rinha-2024q1/1-transacao-e-extrato.md --executor claude
```

Windows (PowerShell):

```powershell
go build -o prumo.exe ./cmd/prumo
$env:PRUMO_HOME = "$HOME\prumo-teste"
.\prumo.exe executar --pipeline exemplos\pipeline.yml --tarefa exemplos\rinha-2024q1\1-transacao-e-extrato.md --executor claude
```

1. O terminal mostra a pasta da tarefa e roda a etapa SPEC com o Claude.
2. No gate, leia a SPEC e escolha: `a` aprova, `j` pede ajuste com um comentário, `r` refaz.
3. A etapa Entrega roda sem IA e o terminal mostra o total de tokens e o custo de tabela.
4. Na pasta da tarefa, o `usage.jsonl` e o `etapas/01-spec/etapa.json` têm o detalhe. No PowerShell, leia com `Get-Content -Encoding UTF8` pra não quebrar os acentos.

O que aconteceu nas primeiras execuções reais está em [exemplos/rinha-2024q1/execucoes/](exemplos/rinha-2024q1/execucoes/).

Testes: `go test ./...`

| Checkpoint | Até | O que entrega |
| --- | --- | --- |
| C0 · Decidir | 19/11/2026 | ADRs das decisões que destravam o código |
| C1 · Esqueleto andando | 03/12/2026 | CLI que roda 3 etapas numa tarefa real, com 1 gate manual |
| C2 · Primeiro valor | 17/12/2026 | Uma tarefa da Rinha chega por issue e passa por SPEC → PLAN → Código até uma API que passa nos testes dos critérios de aceite; tarefa, rastro e diff versionados no repositório |

As decisões de arquitetura ficam em [`docs/adr/`](docs/adr/) e o jeito de trabalhar em [`docs/processo.md`](docs/processo.md).

## Como contribuir

Issues abertas, ideias e correções são bem-vindas, com ou sem IA. Comece pelo [CONTRIBUTING.md](CONTRIBUTING.md).

## Propósito

O Prumo foi feito pra educação e pro setor público: pra quem quer estudar, contribuir e praticar como se constrói software, e pra universidades, institutos federais e órgãos públicos que criam software pra sociedade.

## Quem mantém
Mantido por **Vitor Santos** ([GitHub](https://github.com/vitorsantss) · [LinkedIn](https://www.linkedin.com/in/vitorsantss/)), que revisa e aprova as mudanças. Dúvidas e ideias sobre o projeto vão nas [Discussions](https://github.com/vitorsantss/prumo/discussions) ou em issues, pra que a resposta fique à vista de quem tiver a mesma dúvida.

Pra citar o Prumo num trabalho, use o botão "Cite this repository" do GitHub (vem do arquivo `CITATION.cff`).

## Licença

[AGPL-3.0](LICENSE). Quem modificar o Prumo e oferecer a versão modificada, inclusive pela rede, precisa abrir o código das mudanças. O porquê está no [ADR-0004](docs/adr/0004-licenca-agpl-3.md).

Copyright (C) 2026 Vitor Santos
