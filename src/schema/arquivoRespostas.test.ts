import { describe, expect, it } from 'vitest';
import {
  arquivoRespostasSchema,
  carregarArquivoDeRespostas,
  instituicaoArquivoSchema,
  montarArquivoDeRespostas,
  opcoesDoPerfil,
  paraCodigo,
} from './arquivoRespostas';
import type { Questionario } from './questionario';

const questionarioDeTeste: Questionario = {
  dominios: [{
    id: 'backup',
    nome: 'Backup',
    perguntas: [{
      id: 'backup-01',
      texto: 'Teste',
      explicacao: 'Explicação de teste',
      peso: 1,
      opcoes: [{ texto: 'Não', valor: 0 }, { texto: 'Sim', valor: 1 }],
      recomendacao: 'Testar',
      referencia: 'Referência',
    }],
  }],
};

describe('paraCodigo', () => {
  it.each([
    ['Pequeno', 'pequeno'],
    ['Médio', 'medio'],
    ['Grande', 'grande'],
    ['Equipe própria', 'equipe-propria'],
    ['Empresa terceirizada', 'empresa-terceirizada'],
    ['Não temos', 'nao-temos'],
    ['Sim', 'sim'],
    ['Parcialmente', 'parcialmente'],
    ['Não', 'nao'],
  ])('converte "%s" em "%s"', (texto, codigo) => {
    expect(paraCodigo(texto)).toBe(codigo);
  });
});

describe('opcoesDoPerfil', () => {
  it.each(['porte', 'responsavelPelaTi', 'usoDeProntuario'] as const)(
    'os códigos aceitos em "%s" batem com paraCodigo de cada opção da tela',
    (campo) => {
      const codigosDaTela = opcoesDoPerfil[campo].map(paraCodigo);
      expect(instituicaoArquivoSchema.shape[campo].options).toEqual(codigosDaTela);
    },
  );
});

describe('carregarArquivoDeRespostas', () => {
  it('valida o arquivo, recupera o perfil e ignora perguntas desconhecidas', () => {
    const resultado = carregarArquivoDeRespostas({
      versao: 1,
      instituicao: {
        nome: 'Clínica Exemplo',
        porte: 'medio',
        responsavelPelaTi: 'equipe-propria',
        usoDeProntuario: 'sim',
      },
      respostas: { 'backup-01': 1, 'pergunta-removida': 0 },
    }, questionarioDeTeste);

    expect(resultado).toEqual({
      sucesso: true,
      perfil: {
        nome: 'Clínica Exemplo',
        porte: 'Médio',
        responsavelPelaTi: 'Equipe própria',
        usoDeProntuario: 'Sim',
      },
      respostas: { 'backup-01': 1 },
    });
  });

  it('recusa índice de opção fora da pergunta', () => {
    const resultado = carregarArquivoDeRespostas(
      { versao: 1, instituicao: null, respostas: { 'backup-01': 2 } },
      questionarioDeTeste,
    );

    expect(resultado.sucesso).toBe(false);
  });

  it('recusa arquivo inválido pelo schema', () => {
    expect(arquivoRespostasSchema.safeParse({ respostas: {} }).success).toBe(false);
  });
});

describe('montarArquivoDeRespostas', () => {
  it('inclui o perfil inteiro e o índice das opções', () => {
    const perfil = {
      nome: '  Clínica Exemplo ',
      porte: 'Médio',
      responsavelPelaTi: 'Equipe própria',
      usoDeProntuario: 'Não',
    };

    expect(montarArquivoDeRespostas(perfil, { 'backup-01': 0, 'backup-02': 2 })).toEqual({
      versao: 1,
      instituicao: {
        nome: 'Clínica Exemplo',
        porte: 'medio',
        responsavelPelaTi: 'equipe-propria',
        usoDeProntuario: 'nao',
      },
      respostas: { 'backup-01': 0, 'backup-02': 2 },
    });
  });

  it('usa null quando o perfil não foi preenchido', () => {
    expect(montarArquivoDeRespostas(null, {}).instituicao).toBeNull();
  });
});
