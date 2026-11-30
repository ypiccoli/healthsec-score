# Relatório

Relatório consolidado para salvar em PDF, gerado no próprio navegador.

- O PDF sai pela impressão do navegador (`window.print()`), com estilo de impressão. Sem biblioteca nova e sem enviar dados para fora do computador do cliente.
- Gráfico por domínio com Recharts, já na stack.
- A tela de resultado e o relatório exibem o que `calcularScoring` (`src/scoring/`) devolve, sem recalcular. Nome e cor de cada faixa ficam em `src/components/classificacao.ts`.
