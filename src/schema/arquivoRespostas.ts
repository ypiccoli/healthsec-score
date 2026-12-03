import type { PerfilInstituicao } from '../pages/PaginaPerfil';
import type { Questionario, Respostas } from './questionario';
import { z } from 'zod';

// Converte o texto da opção em código: "Equipe própria" vira "equipe-propria".
export function paraCodigo(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ /g, '-');
}

// Opções do perfil como aparecem na tela. Fonte única: a tela de perfil e o schema
// do arquivo usam esta lista (um teste confere que os códigos batem com paraCodigo).
export const opcoesDoPerfil = {
  porte: ['Pequeno', 'Médio', 'Grande'],
  responsavelPelaTi: ['Equipe própria', 'Empresa terceirizada', 'Não temos'],
  usoDeProntuario: ['Sim', 'Parcialmente', 'Não'],
} as const;

// Formato descrito em docs/questionario-formato.md, seção "Arquivo de respostas".
export function montarArquivoDeRespostas(
  perfil: PerfilInstituicao | null,
  respostas: Respostas,
) {
  return {
    versao: 1 as const,
    instituicao: perfil && {
      nome: perfil.nome.trim(),
      porte: paraCodigo(perfil.porte),
      responsavelPelaTi: paraCodigo(perfil.responsavelPelaTi),
      usoDeProntuario: paraCodigo(perfil.usoDeProntuario),
    },
    respostas,
  };
}

export const instituicaoArquivoSchema = z.object({
  nome: z.string(),
  porte: z.enum(['pequeno', 'medio', 'grande']),
  responsavelPelaTi: z.enum(['equipe-propria', 'empresa-terceirizada', 'nao-temos']),
  usoDeProntuario: z.enum(['sim', 'parcialmente', 'nao']),
});

export const arquivoRespostasSchema = z.object({
  versao: z.literal(1),
  instituicao: instituicaoArquivoSchema.nullable(),
  respostas: z.record(z.string(), z.number().int().nonnegative()),
});

export type ArquivoDeRespostas = z.infer<typeof arquivoRespostasSchema>;

function textoDaOpcao(campo: keyof typeof opcoesDoPerfil, codigo: string): string {
  const opcao = opcoesDoPerfil[campo].find((texto) => paraCodigo(texto) === codigo);
  return opcao ?? '';
}

export function carregarArquivoDeRespostas(
  dados: unknown,
  questionario: Questionario,
):
  | { sucesso: true; perfil: PerfilInstituicao | null; respostas: Respostas }
  | { sucesso: false; mensagem: string } {
  const resultado = arquivoRespostasSchema.safeParse(dados);

  if (!resultado.success) {
    return {
      sucesso: false,
      mensagem: 'O arquivo não tem o formato esperado de respostas.',
    };
  }

  const perguntas = new Map(
    questionario.dominios.flatMap((dominio) => dominio.perguntas.map((pergunta) => [pergunta.id, pergunta])),
  );
  const respostas: Respostas = {};

  for (const [perguntaId, indiceDaOpcao] of Object.entries(resultado.data.respostas)) {
    const pergunta = perguntas.get(perguntaId);
    if (!pergunta) continue;

    if (indiceDaOpcao >= pergunta.opcoes.length) {
      return {
        sucesso: false,
        mensagem: `A resposta da pergunta "${perguntaId}" não é válida.`,
      };
    }

    respostas[perguntaId] = indiceDaOpcao;
  }

  const perfil = resultado.data.instituicao
    ? {
        nome: resultado.data.instituicao.nome,
        porte: textoDaOpcao('porte', resultado.data.instituicao.porte),
        responsavelPelaTi: textoDaOpcao(
          'responsavelPelaTi',
          resultado.data.instituicao.responsavelPelaTi,
        ),
        usoDeProntuario: textoDaOpcao(
          'usoDeProntuario',
          resultado.data.instituicao.usoDeProntuario,
        ),
      }
    : null;

  return { sucesso: true, perfil, respostas };
}
