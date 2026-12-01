import { describe, expect, it } from 'vitest';
import { montarArquivoDeRespostas, paraCodigo } from './arquivoRespostas';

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
