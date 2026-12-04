import { Alert, Anchor, Button, Container, FileInput, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Cabecalho } from '../components/Cabecalho';
import { IconeCadeado } from '../components/Icones';

export interface AvisoDaPaginaInicial {
  tipo: 'sucesso' | 'erro';
  texto: string;
}

interface PaginaInicialProps {
  aoComecar: () => void;
  aoContinuar: () => void;
  aoCarregarArquivo: (arquivo: File | null) => void;
  aviso: AvisoDaPaginaInicial | null;
  avaliacaoSalvaCompleta: boolean;
  aoVerRelatorio: () => void;
}

const passos = [
  {
    titulo: 'Responda',
    descricao: 'Perguntas simples sobre acessos, backup, rede, LGPD e pessoas.',
  },
  {
    titulo: 'Veja sua nota',
    descricao: 'Nota geral, nota por área e o que corrigir primeiro.',
  },
  {
    titulo: 'Baixe o relatório',
    descricao: 'Leve o resultado para a diretoria em PDF.',
  },
];

export function PaginaInicial({
  aoComecar,
  aoContinuar,
  aoCarregarArquivo,
  aviso,
  avaliacaoSalvaCompleta,
  aoVerRelatorio,
}: PaginaInicialProps) {
  return (
    <div className="pagina">
      <Cabecalho aoIrParaInicio={() => undefined} />

      <Container size="xl" className="hero-inicio">
        <Stack gap="xl">
          <Stack gap="md">
            <Text className="etiqueta-hero">AUTOAVALIAÇÃO GRATUITA PARA HOSPITAIS</Text>
            <Title order={1} className="titulo-principal titulo-hero">
              Avalie a segurança da informação do seu hospital
            </Title>
            <Text size="xl" className="texto-suave descricao-hero">
              Responda a um questionário guiado e receba uma visão geral das prioridades de
              melhoria para cada área.
            </Text>
            <Group mt="sm">
              <Button size="lg" onClick={aoComecar}>
                Começar avaliação
              </Button>
              <Button size="lg" variant="outline" onClick={aoContinuar}>
                Continuar avaliação salva
              </Button>
            </Group>
            <Stack gap="xs" maw={420}>
              <FileInput
                label="Ou carregue uma avaliação"
                placeholder="Selecionar arquivo .json"
                accept="application/json,.json"
                clearable
                onChange={aoCarregarArquivo}
              />
              {aviso && (
                <Alert color={aviso.tipo === 'sucesso' ? 'teal' : 'orange'}>
                  {aviso.texto}
                  {aviso.tipo === 'sucesso' && avaliacaoSalvaCompleta && (
                    <>
                      {' '}
                      <Anchor
                        component="button"
                        type="button"
                        onClick={aoVerRelatorio}
                        c="teal.9"
                        fw={700}
                      >
                        Ver relatório
                      </Anchor>
                    </>
                  )}
                </Alert>
              )}
            </Stack>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg" id="como-funciona">
            {passos.map((passo, indice) => (
              <Paper key={passo.titulo} className="cartao-site passo-inicio" p="lg" radius="md">
                <Stack gap="sm">
                  <div className="numero-passo">{indice + 1}</div>
                  <Text fw={800} size="lg">
                    {passo.titulo}
                  </Text>
                  <Text className="texto-suave">{passo.descricao}</Text>
                </Stack>
              </Paper>
            ))}
          </SimpleGrid>

          <Paper className="faixa-privacidade" p="lg" radius="md">
            <Group wrap="nowrap" align="flex-start">
              <span className="icone-cadeado">
                <IconeCadeado tamanho={22} />
              </span>
              <Text>
                <strong>Seus dados ficam com você.</strong> As respostas ficam salvas só neste
                navegador e nada é enviado para servidor.
              </Text>
            </Group>
          </Paper>

          <Text ta="center" size="sm" className="texto-suave" mt="xl">
            Projeto acadêmico FTEC/UNIFTEC
          </Text>
        </Stack>
      </Container>
    </div>
  );
}
