import type { PerfilInstituicao } from '../pages/PaginaPerfil';
import type { Respostas } from './questionario';

// Converte o texto da opção em código: "Equipe própria" vira "equipe-propria".
export function paraCodigo(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ /g, '-');
}

// Formato descrito em docs/questionario-formato.md, seção "Arquivo de respostas".
export function montarArquivoDeRespostas(
  perfil: PerfilInstituicao | null,
  respostas: Respostas,
) {
  return {
    versao: 1,
    instituicao: perfil && {
      nome: perfil.nome.trim(),
      porte: paraCodigo(perfil.porte),
      responsavelPelaTi: paraCodigo(perfil.responsavelPelaTi),
      usoDeProntuario: paraCodigo(perfil.usoDeProntuario),
    },
    respostas,
  };
}
