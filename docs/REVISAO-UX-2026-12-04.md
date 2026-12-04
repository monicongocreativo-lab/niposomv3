# Revisão de UX/UI — 4 de dezembro de 2026

## Âmbito e decisão
Revisão local do protótipo. O utilizador decidiu tratar o menu individualmente; não avançar com novo desenho do menu horizontal sem essa etapa. O PDF 01-12-dev02 contém cartões e listagens, não uma referência de menu.

## Correções realizadas nesta revisão
- Famílias podem abrir o catálogo por URL persistente (`?catalog=all&family=...`), com título, breadcrumb e filtro coerentes.
- Uma família sem artigos mantém a seleção e apresenta um estado vazio, em vez de mostrar produtos de outra família.
- Os destinos de famílias preservam `client=1` quando presente.
- Ligações de subfamílias do explorador usam o catálogo e a pesquisa na URL, evitando alternâncias incompletas entre páginas.
- Título da página inicial substituído por “Niposom — Tecnologia para profissionais”.
- Antes da decisão de separar o menu: hamburguesa simplificado para categorias/famílias; fundo branco e contraste corrigidos; links familiares diretos; foco do teclado contido no painel e conteúdo fechado inerte. Estas alterações já estão no código local.

## Verificações efetuadas
No Chromium, viewport móvel de 390 px:
- Início, Marcas, Media e detalhe de produto: sem overflow horizontal; as rotas mostram apenas a secção correta.
- Catálogo Motherboards: 20 resultados e filtro Motherboards ativo.
- Catálogo Caixas pc: zero resultados e seleção preservada.
- Hamburguesa: 8 categorias, 58 famílias, zero grupos de subfamílias.
Estas verificações não equivalem a ensaios em aparelhos físicos ou Safari.

## Prioridades para a próxima revisão
1. Dados: confirmar referência/SKU/modelo/EAN por produto. O protótipo possui exemplos e descrições incompletas; não extrapolar disponibilidade nem descrições técnicas.
2. Sessão: `client=1` é uma simulação visual, não autenticação. Definir regras consistentes para preço, stock e compra de visitantes antes de integrar backend.
3. Pesquisa: consolidar filtros, pesquisa e paginação na URL, incluindo navegação voltar/avançar e limpeza de filtros. Os destinos de família já estão persistentes; todos os restantes estados ainda não.
4. CSS: consolidar gradualmente styles.css e os ficheiros de sobreposições por componente. Evitar refatoração massiva sem comparar capturas de desktop e mobile.
5. Estados: padronizar carregamento, vazio, falha de imagem e falha de conteúdo externo. Media depende de Publitas e dos recursos remotos.
6. Acessibilidade: completar auditoria de teclado e leitores de ecrã para todas as janelas, carrosséis e pesquisa; os testes desta revisão cobrem apenas parte desses percursos.
7. Integrações: wishlist atual é local à página; compra/conta não devem ser apresentadas como serviços transacionais concluídos. Validar persistência e backend na fase funcional.

## Limites
Sem publicação, autenticação real, checkout, testes físicos ou auditoria completa de desempenho. Não houve substituição global do desenho aprovado. Este documento distingue as correções implementadas das melhorias ainda propostas.
