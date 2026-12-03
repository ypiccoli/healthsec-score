import {
  Button,
  Container,
  Group,
  Paper,
  Radio,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { Cabecalho } from '../components/Cabecalho';
import { opcoesDoPerfil } from '../schema/arquivoRespostas';

export interface PerfilInstituicao {
  nome: string;
  porte: string;
  responsavelPelaTi: string;
  usoDeProntuario: string;
}

interface PaginaPerfilProps {
  perfil: PerfilInstituicao | null;
  aoVoltar: () => void;
  aoAvancar: (perfil: PerfilInstituicao) => void;
}

interface GrupoDeOpcoesProps {
  titulo: string;
  opcoes: readonly string[];
  valor: string;
  aoMudar: (valor: string) => void;
}

function GrupoDeOpcoes({ titulo, opcoes, valor, aoMudar }: GrupoDeOpcoesProps) {
  return (
    <Radio.Group label={titulo} value={valor} onChange={aoMudar}>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" mt="xs">
        {opcoes.map((opcao) => (
          <Paper
            component="label"
            key={opcao}
            className={`opcao-cartao ${valor === opcao ? 'opcao-cartao-selecionada' : ''}`}
          >
            <Group wrap="nowrap">
              <Radio value={opcao} />
              <Text fw={valor === opcao ? 700 : 500}>{opcao}</Text>
            </Group>
          </Paper>
        ))}
      </SimpleGrid>
    </Radio.Group>
  );
}

export function PaginaPerfil({ perfil, aoVoltar, aoAvancar }: PaginaPerfilProps) {
  const [nomeDaInstituicao, setNomeDaInstituicao] = useState(perfil?.nome ?? '');
  const [porte, setPorte] = useState(perfil?.porte ?? 'Médio');
  const [responsavelPelaTi, setResponsavelPelaTi] = useState(perfil?.responsavelPelaTi ?? 'Empresa terceirizada');
  const [usoDeProntuario, setUsoDeProntuario] = useState(perfil?.usoDeProntuario ?? 'Sim');

  return (
    <div className="pagina">
      <Cabecalho etapaAtual="perfil" aoIrParaInicio={aoVoltar} />

      <Container size="md" py={56}>
        <Stack gap="xl">
          <div>
            <Title order={1} className="titulo-principal">
              Conte um pouco sobre o hospital
            </Title>
            <Text size="lg" className="texto-suave" mt="xs">
              Isso ajuda a apresentar o protótipo de acordo com o porte. Leva menos de um minuto.
            </Text>
          </div>

          <Paper className="cartao-site formulario-perfil" radius="md">
            <Stack gap="xl">
              <TextInput
                label="Nome da instituição"
                description="Opcional. O nome aparece no relatório, no PDF e no arquivo de respostas."
                placeholder="Ex.: Hospital São Exemplo"
                size="md"
                value={nomeDaInstituicao}
                onChange={(evento) => setNomeDaInstituicao(evento.currentTarget.value)}
              />

              <GrupoDeOpcoes
                titulo="Porte do hospital"
                opcoes={opcoesDoPerfil.porte}
                valor={porte}
                aoMudar={setPorte}
              />
              <GrupoDeOpcoes
                titulo="Quem cuida da TI?"
                opcoes={opcoesDoPerfil.responsavelPelaTi}
                valor={responsavelPelaTi}
                aoMudar={setResponsavelPelaTi}
              />
              <GrupoDeOpcoes
                titulo="Usa prontuário eletrônico?"
                opcoes={opcoesDoPerfil.usoDeProntuario}
                valor={usoDeProntuario}
                aoMudar={setUsoDeProntuario}
              />
            </Stack>
          </Paper>

          <Group justify="space-between">
            <Button variant="outline" size="md" onClick={aoVoltar}>
              Voltar
            </Button>
            <Button size="md" onClick={() => aoAvancar({ nome: nomeDaInstituicao, porte, responsavelPelaTi, usoDeProntuario })}>
              Ir para o questionário
            </Button>
          </Group>
        </Stack>
      </Container>
    </div>
  );
}
