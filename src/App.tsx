import { Alert, Container } from '@mantine/core';
import { useEffect, useState } from 'react';
import dadosDoQuestionario from './data/questionario.json';
import { PaginaInicial, type AvisoDaPaginaInicial } from './pages/PaginaInicial';
import { PaginaPerfil, type PerfilInstituicao } from './pages/PaginaPerfil';
import { PaginaQuestionario } from './pages/PaginaQuestionario';
import { PaginaRelatorio } from './pages/PaginaRelatorio';
import { PaginaResultado } from './pages/PaginaResultado';
import { calcularScoring } from './scoring';
import {
  carregarArquivoDeRespostas,
  montarArquivoDeRespostas,
} from './schema/arquivoRespostas';
import { questionarioSchema, type Respostas } from './schema/questionario';

type TelaAtual = 'inicio' | 'perfil' | 'questionario' | 'resultado' | 'relatorio';
const chaveDaAvaliacaoSalva = 'healthsec-score-avaliacao';
const mensagemSemArmazenamento =
  'Este navegador não permite salvar a avaliação. Você pode usar o site normalmente, mas as respostas não ficam guardadas aqui.';

interface EstadoSalvo {
  arquivo: ReturnType<typeof montarArquivoDeRespostas>;
  indiceDaPergunta: number;
}

function interpretarEstadoSalvo(dados: unknown): EstadoSalvo | null {
  if (!dados || typeof dados !== 'object') return null;

  const possivelEstado = dados as Partial<EstadoSalvo>;
  if (possivelEstado.arquivo) {
    const indiceDaPergunta =
      typeof possivelEstado.indiceDaPergunta === 'number' &&
      Number.isInteger(possivelEstado.indiceDaPergunta)
        ? possivelEstado.indiceDaPergunta
        : 0;

    return {
      arquivo: possivelEstado.arquivo,
      indiceDaPergunta,
    };
  }

  // Compatibilidade com avaliações salvas antes de existir o índice da pergunta.
  return {
    arquivo: dados as EstadoSalvo['arquivo'],
    indiceDaPergunta: 0,
  };
}

// O navegador pode bloquear o localStorage (modo privado, política da instituição).
// Nesse caso o site segue funcionando, só sem salvar.
function salvarNoNavegador(estado: EstadoSalvo): boolean {
  try {
    window.localStorage.setItem(chaveDaAvaliacaoSalva, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

function lerDoNavegador(): { sucesso: true; salvo: string | null } | { sucesso: false } {
  try {
    return { sucesso: true, salvo: window.localStorage.getItem(chaveDaAvaliacaoSalva) };
  } catch {
    return { sucesso: false };
  }
}

function apagarDoNavegador() {
  try {
    window.localStorage.removeItem(chaveDaAvaliacaoSalva);
  } catch {
    // Sem acesso ao armazenamento não há o que apagar.
  }
}

function existeAvaliacaoSalva(): boolean {
  const leitura = lerDoNavegador();
  if (!leitura.sucesso || !leitura.salvo) return false;

  try {
    return Boolean(interpretarEstadoSalvo(JSON.parse(leitura.salvo))?.arquivo);
  } catch {
    return false;
  }
}

function avaliacaoSalvaEstaCompleta(questionario: ReturnType<typeof questionarioSchema.parse>): boolean {
  const leitura = lerDoNavegador();
  if (!leitura.sucesso || !leitura.salvo) return false;

  try {
    const estado = interpretarEstadoSalvo(JSON.parse(leitura.salvo));
    if (!estado) return false;

    const carregado = carregarArquivoDeRespostas(estado.arquivo, questionario);
    if (!carregado.sucesso) return false;

    return questionario.dominios
      .flatMap((dominio) => dominio.perguntas)
      .every((pergunta) => carregado.respostas[pergunta.id] !== undefined);
  } catch {
    return false;
  }
}

// Impede que um arquivo de perguntas inválido chegue até as telas.
const questionarioValidado = questionarioSchema.safeParse(dadosDoQuestionario);
const questionarioParaValidacaoDaAvaliacao = questionarioValidado.success
  ? questionarioValidado.data
  : null;

export function App() {
  const [telaAtual, setTelaAtual] = useState<TelaAtual>('inicio');
  const [indiceDaPergunta, setIndiceDaPergunta] = useState(0);
  const [perfil, setPerfil] = useState<PerfilInstituicao | null>(null);
  const [respostas, setRespostas] = useState<Respostas>({});
  const [aviso, setAviso] = useState<AvisoDaPaginaInicial | null>(null);
  const [avaliacaoSalvaCompleta, setAvaliacaoSalvaCompleta] = useState(false);

  useEffect(() => {
    if (!perfil && Object.keys(respostas).length === 0) return;

    salvarNoNavegador({
      arquivo: montarArquivoDeRespostas(perfil, respostas),
      indiceDaPergunta,
    });
  }, [perfil, respostas, indiceDaPergunta]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [telaAtual, indiceDaPergunta]);

  useEffect(() => {
    if (existeAvaliacaoSalva()) {
      setAviso({ tipo: 'sucesso', texto: 'Há uma avaliação salva neste navegador.' });
      setAvaliacaoSalvaCompleta(
        questionarioParaValidacaoDaAvaliacao
          ? avaliacaoSalvaEstaCompleta(questionarioParaValidacaoDaAvaliacao)
          : false,
      );
    }
  }, []);

  if (!questionarioValidado.success) {
    return (
      <Container size="sm" py="xl">
        <Alert color="red" title="Não foi possível carregar o questionário">
          Verifique o arquivo de perguntas e tente novamente.
        </Alert>
      </Container>
    );
  }

  const questionario = questionarioValidado.data;
  const perguntas = questionario.dominios.flatMap((dominio) => dominio.perguntas);
  const perguntaAtual = perguntas[indiceDaPergunta];

  function irParaInicio() {
    const existeAvaliacao = existeAvaliacaoSalva();
    setAviso(
      existeAvaliacao
        ? { tipo: 'sucesso', texto: 'Há uma avaliação salva neste navegador.' }
        : null,
    );
    setAvaliacaoSalvaCompleta(existeAvaliacao && avaliacaoSalvaEstaCompleta(questionario));
    setTelaAtual('inicio');
  }

  function comecarAvaliacao() {
    apagarDoNavegador();
    setAviso(null);
    setAvaliacaoSalvaCompleta(false);
    setPerfil(null);
    setRespostas({});
    setIndiceDaPergunta(0);
    setTelaAtual('perfil');
  }

  function continuarAvaliacaoSalva(abrirResultado = false) {
    const leitura = lerDoNavegador();
    if (!leitura.sucesso) {
      setAviso({ tipo: 'erro', texto: mensagemSemArmazenamento });
      return;
    }

    const salvo = leitura.salvo;
    if (!salvo) {
      setAviso({ tipo: 'erro', texto: 'Ainda não há uma avaliação salva neste navegador.' });
      return;
    }

    try {
      const estado = interpretarEstadoSalvo(JSON.parse(salvo));
      if (!estado) {
        setAviso({ texto: 'Não foi possível ler a avaliação salva.', tipo: 'erro' });
        return;
      }

      const carregado = carregarArquivoDeRespostas(estado.arquivo, questionario);
      if (!carregado.sucesso) {
        setAviso({ tipo: 'erro', texto: carregado.mensagem });
        return;
      }

      setPerfil(carregado.perfil);
      setRespostas(carregado.respostas);
      const primeiraPerguntaSemResposta = perguntas.findIndex(
        (pergunta) => carregado.respostas[pergunta.id] === undefined,
      );
      const avaliacaoCompleta = primeiraPerguntaSemResposta < 0;
      const indiceSalvo = Math.max(0, Math.min(estado.indiceDaPergunta, perguntas.length - 1));
      setIndiceDaPergunta(
        avaliacaoCompleta ? indiceSalvo : primeiraPerguntaSemResposta,
      );
      setAviso(null);
      setAvaliacaoSalvaCompleta(avaliacaoCompleta);
      setTelaAtual(abrirResultado && avaliacaoCompleta ? 'resultado' : 'questionario');
    } catch {
      setAviso({ tipo: 'erro', texto: 'Não foi possível ler a avaliação salva.' });
    }
  }

  async function carregarArquivo(arquivo: File | null) {
    if (!arquivo) return;

    try {
      const dados = JSON.parse(await arquivo.text());
      const carregado = carregarArquivoDeRespostas(dados, questionario);
      if (!carregado.sucesso) {
        setAviso({ tipo: 'erro', texto: carregado.mensagem });
        return;
      }

      setPerfil(carregado.perfil);
      setRespostas(carregado.respostas);
      const primeiraPerguntaSemResposta = perguntas.findIndex(
        (pergunta) => carregado.respostas[pergunta.id] === undefined,
      );
      const avaliacaoCompleta = primeiraPerguntaSemResposta < 0;
      setIndiceDaPergunta(avaliacaoCompleta ? 0 : primeiraPerguntaSemResposta);
      setAviso(null);
      setAvaliacaoSalvaCompleta(false);
      setTelaAtual(avaliacaoCompleta ? 'resultado' : 'questionario');
    } catch {
      setAviso({
        tipo: 'erro',
        texto: 'Não foi possível ler o arquivo. Escolha um JSON de respostas válido.',
      });
    }
  }

  function registrarResposta(indiceDaOpcao: number) {
    setRespostas((respostasAtuais) => ({
      ...respostasAtuais,
      [perguntaAtual.id]: indiceDaOpcao,
    }));
  }

  function avancarQuestionario() {
    const chegouNaUltimaPergunta = indiceDaPergunta === perguntas.length - 1;

    if (chegouNaUltimaPergunta) {
      setTelaAtual('resultado');
      return;
    }

    setIndiceDaPergunta((indiceAtual) => indiceAtual + 1);
  }

  function voltarQuestionario() {
    if (indiceDaPergunta === 0) {
      setTelaAtual('perfil');
      return;
    }

    setIndiceDaPergunta((indiceAtual) => indiceAtual - 1);
  }

  if (telaAtual === 'inicio') {
    return (
      <PaginaInicial
        aoComecar={comecarAvaliacao}
        aoContinuar={continuarAvaliacaoSalva}
        aoCarregarArquivo={carregarArquivo}
        aviso={aviso}
        avaliacaoSalvaCompleta={avaliacaoSalvaCompleta}
        aoVerRelatorio={() => {
          continuarAvaliacaoSalva(true);
        }}
      />
    );
  }

  if (telaAtual === 'perfil') {
    return (
      <PaginaPerfil
        perfil={perfil}
        aoVoltar={irParaInicio}
        aoAvancar={(dados) => {
          setPerfil(dados);
          setTelaAtual('questionario');
        }}
      />
    );
  }

  if (telaAtual === 'resultado' || telaAtual === 'relatorio') {
    try {
      const resultado = calcularScoring(questionario, respostas);

      if (telaAtual === 'resultado') {
        return (
          <PaginaResultado
            resultado={resultado}
            aoIrParaInicio={irParaInicio}
            aoRevisar={() => {
              setIndiceDaPergunta(0);
              setTelaAtual('questionario');
            }}
            aoVerRelatorio={() => setTelaAtual('relatorio')}
          />
        );
      }

      return (
        <PaginaRelatorio
          respostas={respostas}
          perfil={perfil}
          resultado={resultado}
          aoIrParaInicio={irParaInicio}
          aoVoltarParaResultado={() => setTelaAtual('resultado')}
        />
      );
    } catch {
      return (
        <Container size="sm" py="xl">
          <Alert color="red" title="Não foi possível calcular o resultado">
            Verifique se todas as perguntas foram respondidas e tente novamente.
          </Alert>
        </Container>
      );
    }
  }

  return (
    <PaginaQuestionario
      questionario={questionario}
      indiceDaPergunta={indiceDaPergunta}
      respostaSelecionada={respostas[perguntaAtual.id]}
      aoResponder={registrarResposta}
      aoAvancar={avancarQuestionario}
      aoVoltar={voltarQuestionario}
      aoSalvar={() => {
        const salvou = salvarNoNavegador({
          arquivo: montarArquivoDeRespostas(perfil, respostas),
          indiceDaPergunta,
        });
        const avaliacaoCompleta = perguntas.every(
          (pergunta) => respostas[pergunta.id] !== undefined,
        );
        setAviso(
          salvou
            ? { tipo: 'sucesso', texto: 'Avaliação salva neste navegador.' }
            : { tipo: 'erro', texto: mensagemSemArmazenamento },
        );
        setAvaliacaoSalvaCompleta(salvou && avaliacaoCompleta);
        setTelaAtual('inicio');
      }}
      aoIrParaInicio={irParaInicio}
    />
  );
}
