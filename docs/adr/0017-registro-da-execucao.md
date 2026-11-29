# 0017 · Registro da execução versionado no repositório

- **Status:** Proposto
- **Data:** 2026-11-29

## Contexto
O C1 terminou com um erro: o fluxo andou, mas as saídas ficaram só na máquina do mantenedor, e ninguém conseguia conferir o que o Prumo produziu (retrospectiva na issue-mãe [#10](https://github.com/vitorsantss/prumo/issues/10)). Pelo [ADR-0001](0001-arquivos-como-fonte-da-verdade.md) e pelo [ADR-0007](0007-modelo-de-execucao.md), a pasta da tarefa mora fora do repositório e não é versionada. Isso continua certo pra pasta de trabalho, mas deixa a pesquisa sem evidência pública. As saídas do C1 só viraram conferíveis quando foram copiadas à mão pra `exemplos/rinha-2024q1/execucoes/`.

O Prumo conduz tarefas sobre um repositório do usuário, novo ou existente, e o que ele produz é o diff de cada tarefa e o rastro de como chegou nele ([README](../../README.md)). Então o que precisa ficar conferível não é o projeto, é a execução.

O que a literatura e a prática dizem:
- Pesquisa computacional reproduzível pede registrar como cada resultado foi produzido, guardar os resultados intermediários e dar acesso público às execuções e aos resultados[^sandve].
- Isso tem nome, *research compendium*: uma forma padrão de organizar os materiais de uma pesquisa pra que outros inspecionem, reproduzam e estendam[^marwick].
- A política de artefatos da ACM lembra que um resultado não está estabelecido enquanto não pode ser reproduzido de forma independente, e que artefatos públicos podem ser auditados por qualquer pessoa[^acm]. Guias de avaliação de artefatos pedem uma versão específica, como um commit do git, e mudanças separadas num arquivo de patch[^sosp].
- O git já tem o formato: o `git format-patch` gera o diff entre um commit e o anterior, com a descrição junto, em texto puro[^format-patch].
- O SWE-bench passou pelo mesmo problema. O repositório de experimentos guarda uma pasta por execução, com data e modelo no nome, contendo resultados, logs e trajetórias[^swe-experimentos]. Quando cresceu, o histórico ficou pesado a ponto de recomendarem clonar só o último commit[^swe-clone], e os logs e trajetórias foram pra fora do git, num bucket público, ficando no repositório só o que é pequeno[^swe-bucket].

## Decisão

```mermaid
flowchart LR
  T["Pasta da tarefa<br/>fora do repositório<br/>(ADR-0001, ADR-0007)"] --> E["Comando de exportar<br/>(núcleo)"]
  E --> C{"Checagem:<br/>caminho absoluto, sessão,<br/>credencial?"}
  C -->|"encontrou"| X["Não exporta"]
  C -->|"limpo"| R["Registro da execução<br/>exemplos/&lt;caso&gt;/execucoes/&lt;id&gt;/"]
```

1. **Como a tarefa roda não muda.** A pasta de trabalho continua fora do repositório e sem versionamento, como decidem o [ADR-0001](0001-arquivos-como-fonte-da-verdade.md) e o [ADR-0007](0007-modelo-de-execucao.md). Este ADR complementa os dois.
2. **Nasce o registro da execução:** uma cópia, que não muda depois de exportada, de:
   - a tarefa como foi recebida;
   - a saída de cada etapa e de cada tentativa, não só a aprovada;
   - `gates.jsonl`, `usage.jsonl`, o `etapa.json` de cada etapa e o `tarefa.json`;
   - o diff final do código em formato patch, com o commit-base do repositório onde a tarefa rodou.
3. **O mesmo formato serve pros dois cenários.** Num projeto do zero, o commit-base é o repositório vazio. Num projeto existente, como uma issue de um projeto open source, é o commit conhecido do projeto. Quem quiser conferir aplica o patch sobre o commit-base e roda.
4. **Onde fica:** nos casos de pesquisa do Prumo, em `exemplos/<caso>/execucoes/<id>/`. Onde um usuário guarda o registro do próprio projeto fica pra um ADR futuro, quando houver usuário além do mantenedor.
5. **O registro é gerado por um comando do núcleo**, não à mão. O nome, as opções e a saída do comando saem da SPEC.
6. **Antes de exportar, uma checagem:** nenhum caminho absoluto, identificador de sessão ou credencial ([ADR-0003](0003-dado-sensivel-fora-da-ia.md)). Se encontrar, não exporta e diz o que achou.
7. **O nome da tarefa continua `AAAAMMDD-HHMMSS-slug`.** O formato não depende de nenhuma forja.
8. **O log completo do agente nunca vai pro repositório.** Ele pode conter tudo o que o agente leu, inclusive código-fonte e segredos, e log com dado sensível vira ele mesmo um dado a proteger[^asvs]. Um log estruturado, montado só com campos que o Prumo controla, quando existir ([#157](https://github.com/vitorsantss/prumo/issues/157)), segue as mesmas regras do rastro.
9. **Quando reabrir esta decisão:** se a pasta de execuções crescer a ponto de pesar no clone. O GitHub recomenda repositórios abaixo de 1 GB[^github-grandes]; as duas primeiras execuções somam 140 KB. Até lá, não há limite automático.

## Alternativas consideradas
- **Repositório separado por projeto produzido:** deixa o Prumo limpo, mas é mais um repositório pra manter e precisa de hospedagem. Descartada pelo mantenedor.
- **Tudo fora do git, num arquivo permanente como o Zenodo:** dá DOI e não pesa no repositório, mas a evidência deixa de ser legível navegando no repositório e passa a depender de um serviço externo. Fica como caminho se a decisão 9 for acionada.

## Consequências
- Qualquer pessoa confere uma execução: lê a SPEC e o PLAN de cada tentativa, vê o rastro e aplica o diff.
- O repositório do Prumo cresce um pouco a cada execução de pesquisa.
- A exportação precisa acontecer antes da limpeza de retenção do [ADR-0007](0007-modelo-de-execucao.md) (decisão 12), que apaga parte da pasta da tarefa na entrega.
- Guardar o texto de cada tentativa exige mudar a gravação das etapas ([#151](https://github.com/vitorsantss/prumo/issues/151)).
- A linha de status do [ADR-0001](0001-arquivos-como-fonte-da-verdade.md) passa a citar este ADR.
- Pro selo mais rigoroso de artefato disponível, algumas conferências exigem arquivo permanente e não aceitam GitHub. Arquivar as execuções em lugar permanente fica como ideia, pra quando a pesquisa for publicada.

## Fontes
[^sandve]: Sandve, Nekrutenko, Taylor e Hovig, *Ten Simple Rules for Reproducible Computational Research*, PLOS Computational Biology, 2013 · https://pmc.ncbi.nlm.nih.gov/articles/PMC3812051
[^marwick]: Marwick, Boettiger e Mullen, *Packaging Data Analytical Work Reproducibly Using R (and Friends)*, The American Statistician, 2018 · https://peerj.com/preprints/3192
[^acm]: ACM, *Artifact Review and Badging* · https://www.acm.org/publications/policies/artifact-review-badging/
[^sosp]: SOSP 2023, *Artifact Evaluation: Badges* · https://sysartifacts.github.io/sosp2023/badges
[^format-patch]: Git, *git-format-patch* · https://git-scm.com/docs/git-format-patch/2.54.0
[^swe-experimentos]: SWE-bench, *experiments* (organização por execução) · https://github.com/swe-bench/experiments
[^swe-clone]: Cópia do repositório de experimentos do SWE-bench (aviso sobre o histórico grande) · https://github.com/bytedance-se-research/experiments
[^swe-bucket]: Cópia do repositório de experimentos do SWE-bench (logs e trajetórias num bucket público) · https://github.com/Kodezi/experiments
[^asvs]: OWASP ASVS 4.0, *V7: Error Handling and Logging* · https://github.com/OWASP/ASVS/blob/master/4.0/en/0x15-V7-Error-Logging.md
[^github-grandes]: GitHub Docs, *About large files on GitHub* · https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
