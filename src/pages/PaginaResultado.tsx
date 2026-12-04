import {
  Badge,
  Button,
  Container,
  Group,
  Paper,
  RingProgress,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useState } from 'react';
import { Bar, BarChart, Rectangle, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Cabecalho } from '../components/Cabecalho';
import type { Classificacao, ResultadoScoring } from '../scoring/tipos';
import { corDaClassificacao, nomeDaClassificacao } from '../components/classificacao';

interface PaginaResultadoProps {
  resultado: ResultadoScoring;
  aoRevisar: () => void;
  aoVerRelatorio: () => void;
  aoIrParaInicio: () => void;
}

function obterResumo(classificacao: Classificacao): string {
  const resumos: Record<Classificacao, string> = {
    critico:
      'A avaliação identificou fragilidades importantes. É recomendável priorizar ações corretivas nos controles de segurança.',
    baixo:
      'A instituição possui oportunidades importantes de melhoria. Priorize os controles com maior perda de pontuação.',
    medio:
      'A instituição apresenta um nível intermediário de maturidade. Algumas práticas precisam ser fortalecidas.',
    alto:
      'A instituição apresenta um bom nível de maturidade nos controles avaliados. Mantenha as práticas e revise-as periodicamente.',
  };

  return resumos[classificacao];
}

export function PaginaResultado({
  resultado,
  aoRevisar,
  aoVerRelatorio,
  aoIrParaInicio,
}: PaginaResultadoProps) {
  const corGeral = corDaClassificacao[resultado.classificacaoGeral];

  const [mostrarTodas, setMostrarTodas] = useState(false);
  const prioridades = resultado.pontosDeAtencao;
  const telaEstreita = useMediaQuery('(max-width: 36em)');
  // Rótulo e barra usam a mesma altura: 2 linhas de nome no desktop e 3 no celular.
  const alturaDominio = telaEstreita ? 92 : 68;
  const primeiraAcao = prioridades[0];
  const visiveis = mostrarTodas ? prioridades : prioridades.slice(0, 3);

  return (
    <div className="pagina">
      <Cabecalho etapaAtual="resultado" aoIrParaInicio={aoIrParaInicio} />

      <Container size="xl" py={{ base: 32, sm: 52 }}>
        <Stack gap="xl">
          <Paper className="cartao-site" p={{ base: 'lg', sm: 38 }} radius="md">
            <div className="resumo-resultado">
              <Group justify="center">
                <RingProgress
                  size={190}
                  thickness={18}
                  roundCaps
                  sections={[
                    {
                      value: resultado.scoreGeralExibicao,
                      color: `${corGeral}.7`,
                    },
                  ]}
                  label={
                    <div>
                      <Text ta="center" fw={900} fz={52} lh={1}>
                        {resultado.scoreGeralExibicao}
                      </Text>
                      <Text ta="center" className="texto-suave">
                        de 100
                      </Text>
                    </div>
                  }
                />
              </Group>

              <Stack gap="md">
                <Title order={1} className="titulo-principal">
                  Resultado da autoavaliação
                </Title>

                <Group gap="sm">
                  <Text fw={700}>Classificação:</Text>
                  <Badge color={corGeral} size="lg">
                    {nomeDaClassificacao[resultado.classificacaoGeral]}
                  </Badge>
                </Group>

                <Text size="lg" className="texto-suave">
                  {obterResumo(resultado.classificacaoGeral)}
                </Text>

                <Group gap="xs">
                  <Badge color="red" variant="light">
                    0–39 Crítico
                  </Badge>
                  <Badge color="orange" variant="light">
                    40–59 Baixo
                  </Badge>
                  <Badge color="yellow" variant="light">
                    60–79 Médio
                  </Badge>
                  <Badge color="green" variant="light">
                    80–100 Alto
                  </Badge>
                </Group>

                {primeiraAcao && (
                  <div className="acao-inicial">
                    <Text fw={700} size="sm">Primeira ação · {primeiraAcao.dominioNome}</Text>
                    <Text mt={4}>{primeiraAcao.recomendacao}</Text>
                  </div>
                )}
                <Button w="fit-content" onClick={aoVerRelatorio}>Ver relatório</Button>
              </Stack>
            </div>
          </Paper>

          <div className="grade-resultado">
            <Paper className="cartao-site" p="xl" radius="md">
              <Title order={2} mb="lg">
                Nota por domínio
              </Title>

              <div className="comparacao-dominios">
                <ul className="rotulos-dominios">
                  {resultado.dominios.map((dominio) => (
                    <li key={dominio.dominioId} style={{ height: alturaDominio }}>
                      <Text size="sm" fw={600}>{dominio.nome}</Text>
                      <Text size="xs" className="texto-suave">
                        {dominio.scoreExibicao}/100 · {nomeDaClassificacao[dominio.classificacao]}
                      </Text>
                    </li>
                  ))}
                </ul>
                <div aria-hidden="true" className="barras-dominios">
                  <ResponsiveContainer width="100%" height={resultado.dominios.length * alturaDominio + 24}>
                    <BarChart data={resultado.dominios} layout="vertical"
                      margin={{ top: 0, right: 12, bottom: 0, left: 8 }} accessibilityLayer={false}>
                      <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 100]}
                        height={24} tick={{ fill: 'var(--hs-texto-suave)', fontSize: 12 }}
                        axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="dominioId" hide />
                      {/* Sem shape, o Recharts descarta a barra de nota 0 junto com o fundo. */}
                      <Bar dataKey="scoreExibicao" barSize={12} radius={6}
                        shape={<Rectangle />}
                        fill="var(--mantine-color-healthsec-5)"
                        background={{ fill: 'var(--hs-superficie-neutra)', radius: 6 }}
                        isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Paper>

            <Stack gap="md">
              <Title order={2}>O que fazer primeiro</Title>

              {resultado.pontosDeAtencao.length === 0 ? (
                <Paper className="cartao-prioridade" p="lg" radius="md">
                  <Text fw={700} c="green.8">
                    Excelente resultado!
                  </Text>
                  <Text className="texto-suave">
                    Todas as respostas receberam a pontuação máxima. Mantenha
                    os controles e continue revisando as práticas de segurança.
                  </Text>
                </Paper>
              ) : (
                visiveis.map((ponto, indice) => (
                  <Paper
                    key={ponto.perguntaId}
                    className="cartao-prioridade"
                    p="lg"
                    radius="md"
                  >
                    <Stack gap="xs">
                      <Group gap="sm">
                        <Badge color="dark">{indice + 1}</Badge>
                        <Text fw={700} c="orange.8">
                          {ponto.dominioNome}
                        </Text>
                      </Group>

                      <Text fw={800} size="lg">
                        {ponto.recomendacao}
                      </Text>

                      <Text className="texto-suave">
                        {ponto.pergunta}
                      </Text>

                      <Text size="sm" fw={700}>
                        Pontos perdidos: {ponto.pontosPerdidos}
                      </Text>
                    </Stack>
                  </Paper>
                ))
              )}
              {prioridades.length > 3 && (
                <Button variant="light" aria-expanded={mostrarTodas}
                  onClick={() => setMostrarTodas(!mostrarTodas)}>
                  {mostrarTodas ? 'Mostrar apenas as três primeiras' : `Ver todas (${prioridades.length})`}
                </Button>
              )}
            </Stack>
          </div>

          <Group justify="space-between">
            <Button variant="outline" size="md" onClick={aoRevisar}>
              Revisar respostas
            </Button>
          </Group>
        </Stack>
      </Container>
    </div>
  );
}
