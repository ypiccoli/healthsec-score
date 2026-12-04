import {
  Badge,
  Button,
  Container,
  Divider,
  Group,
  Paper,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { Cabecalho } from '../components/Cabecalho';
import type { ResultadoScoring } from '../scoring/tipos';
import { corDaClassificacao, nomeDaClassificacao } from '../components/classificacao';
import { montarArquivoDeRespostas } from '../schema/arquivoRespostas';
import type { Respostas } from '../schema/questionario';
import type { PerfilInstituicao } from './PaginaPerfil';

interface PaginaRelatorioProps {
  respostas: Respostas;
  perfil: PerfilInstituicao | null;
  resultado: ResultadoScoring;
  aoVoltarParaResultado: () => void;
  aoIrParaInicio: () => void;
}

export function PaginaRelatorio({
  respostas,
  perfil,
  resultado,
  aoVoltarParaResultado,
  aoIrParaInicio,
}: PaginaRelatorioProps) {
  const [mensagemDeDemonstracao, setMensagemDeDemonstracao] = useState('');

  function baixarRespostas() {
    const conteudo = montarArquivoDeRespostas(perfil, respostas);
    const arquivo = new Blob([JSON.stringify(conteudo, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'healthsec-respostas.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function demonstrarAcao(acao: string) {
    setMensagemDeDemonstracao(
      `${acao} será implementado em uma próxima etapa do projeto.`,
    );
  }

  return (
    <div className="pagina pagina-relatorio">
      <Cabecalho
        aoIrParaInicio={aoIrParaInicio}
        aoVoltarParaResultado={aoVoltarParaResultado}
      />

      <Container size="xl" py={{ base: 24, sm: 52 }} className="relatorio-container">
        <div className="grade-relatorio">
          <Paper className="cartao-site folha-relatorio" radius="md">
            <Stack gap="xl">
              <div className="marca-impressa">HealthSec Score</div>
              <Group
                justify="space-between"
                align="flex-start"
                className="cabecalho-do-relatorio"
              >
                <div>
                  <Text className="etiqueta-hero">
                    RELATÓRIO DE AUTOAVALIAÇÃO
                  </Text>
                  <Title order={1} mt="xs" className="titulo-principal">
                    {perfil?.nome.trim() || 'Resumo da avaliação'}
                  </Title>
                </div>

                <Text ta="right" className="texto-suave detalhes-relatorio">
                  Avaliação de segurança da informação
                </Text>
              </Group>

              <Divider size="md" color="healthsec.5" />

              <Group align="center" className="resumo-relatorio">
                <Text fw={900} fz={64} lh={1}>
                  {resultado.scoreGeralExibicao}
                  <Text component="span" fz={28} className="texto-suave">
                    /100
                  </Text>
                </Text>

                <Badge
                  color={corDaClassificacao[resultado.classificacaoGeral]}
                  size="lg"
                >
                  {nomeDaClassificacao[resultado.classificacaoGeral]}
                </Badge>
                <div className="indicadores-impressos">
                  <strong>{resultado.dominios.length}</strong> domínios avaliados
                  <span> · </span>
                  <strong>{resultado.pontosDeAtencao.length}</strong> pontos de atenção
                </div>
              </Group>

              <div className="acao-inicial">
                <Text fw={700}>{resultado.pontosDeAtencao.length ? 'Primeira ação recomendada' : 'Manutenção dos controles'}</Text>
                <Text>{resultado.pontosDeAtencao[0]?.recomendacao ?? 'Todas as respostas atingiram a pontuação máxima. Revise os controles periodicamente.'}</Text>
              </div>

              <div>
                <Title order={2} mb="md">
                  Resultado por domínio
                </Title>

                <Table.ScrollContainer
                  minWidth={520}
                  className="tabela-relatorio-desktop"
                >
                  <Table verticalSpacing="sm" horizontalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Domínio</Table.Th>
                        <Table.Th>Nota</Table.Th>
                        <Table.Th>Classificação</Table.Th>
                      </Table.Tr>
                    </Table.Thead>

                    <Table.Tbody>
                      {resultado.dominios.map((dominio) => (
                        <Table.Tr key={dominio.dominioId}>
                          <Table.Td>{dominio.nome}</Table.Td>
                          <Table.Td>
                            <span className="barra-impressa" aria-hidden="true">
                              <span style={{ width: `${dominio.scoreExibicao}%` }} />
                            </span>
                            {dominio.scoreExibicao}/100
                          </Table.Td>
                          <Table.Td>
                            {nomeDaClassificacao[dominio.classificacao]}
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>

                <Stack gap="xs" className="lista-dominios-mobile">
                  {resultado.dominios.map((dominio) => (
                    <Paper
                      key={dominio.dominioId}
                      className="dominio-relatorio-mobile"
                      p="md"
                    >
                      <div>
                        <Text fw={700}>{dominio.nome}</Text>
                        <Text size="sm" className="texto-suave">
                          {nomeDaClassificacao[dominio.classificacao]}
                        </Text>
                      </div>

                      <Text fw={900} fz="xl" c="teal.7">
                        {dominio.scoreExibicao}
                      </Text>
                    </Paper>
                  ))}
                </Stack>
              </div>

              <div className={resultado.pontosDeAtencao.length ? "detalhes-prioridades" : undefined}>
                <Title order={2} mb="md">
                  Recomendações e pontos de atenção
                </Title>

                {resultado.pontosDeAtencao.length === 0 ? (
                  <Paper className="explicacao-pergunta" p="md">
                    <Text fw={700} c="green.8">
                      Todas as respostas atingiram a pontuação máxima.
                    </Text>
                    <Text className="texto-suave">
                      Recomenda-se manter os controles existentes e realizar
                      revisões periódicas.
                    </Text>
                  </Paper>
                ) : (
                  <Stack gap="sm">
                    {resultado.pontosDeAtencao.map((ponto, indice) => (
                      <Paper
                        key={ponto.perguntaId}
                        className="explicacao-pergunta"
                        p="md"
                      >
                        <Stack gap="xs">
                          <Text fw={700}>
                            {indice + 1}. {ponto.dominioNome}
                          </Text>

                          <Text>{ponto.pergunta}</Text>

                          <Text className="texto-suave">
                            Recomendação: {ponto.recomendacao}
                          </Text>

                          <Text size="sm" fw={700}>
                            Pontos perdidos: {ponto.pontosPerdidos}
                          </Text>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </div>

              <Divider />

              <Text size="sm" className="texto-suave">
                Autoavaliação informativa. Não substitui auditoria ou consultoria
                especializada.
              </Text>
            </Stack>
          </Paper>

          <Stack gap="lg" className="acoes-relatorio">
            <Paper className="cartao-site" p="xl" radius="md">
              <Title order={2} mb="md">
                Baixar
              </Title>

              <Stack>
                <Button
                  size="md"
                  onClick={() => window.print()}
                >
                  Salvar em PDF
                </Button>

                <Button
                  size="md"
                  variant="outline"
                  onClick={baixarRespostas}
                >
                  Baixar respostas (.json)
                </Button>

                <Text className="texto-suave">
                  Para guardar o relatório, escolha “Salvar como PDF” no destino da impressão.
                </Text>
              </Stack>
            </Paper>

            <Paper className="painel-consultoria" p="xl" radius="md">
              <Stack gap="md">
                <Title order={2} c="white">
                  Quer ajuda para melhorar a nota?
                </Title>

                <Text c="gray.2">
                  Este espaço poderá apresentar o contato da consultoria
                  responsável pelas recomendações.
                </Text>

                <Button
                  color="gray"
                  variant="white"
                  onClick={() => demonstrarAcao('O contato')}
                >
                  Falar com a consultoria
                </Button>
              </Stack>
            </Paper>

            <Paper className="faixa-privacidade" p="lg" radius="md">
              <Text>
                Nenhuma resposta é enviada para servidor nesta demonstração.
              </Text>
            </Paper>

            {mensagemDeDemonstracao && (
              <Text className="aviso-demonstracao">
                {mensagemDeDemonstracao}
              </Text>
            )}
          </Stack>
        </div>
      </Container>
    </div>
  );
}
