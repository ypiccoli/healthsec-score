import type { Classificacao } from '../scoring/tipos';

// Como cada faixa do scoring aparece na tela e no relatório.
export const nomeDaClassificacao: Record<Classificacao, string> = {
  critico: 'Crítico',
  baixo: 'Baixo',
  medio: 'Médio',
  alto: 'Alto',
};

export const corDaClassificacao: Record<Classificacao, string> = {
  critico: 'red',
  baixo: 'orange',
  medio: 'yellow',
  alto: 'green',
};
