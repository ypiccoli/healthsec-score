# Regra de scoring

> Regra implementada em `src/scoring/` (PR #29). Mudou a regra, atualize este documento e os testes no mesmo PR.

O código fica em `src/scoring/`, em funções puras com teste Vitest. As telas só exibem o que essas funções devolvem.

## Cálculo

0. **Todas as perguntas precisam de resposta.** Se faltar alguma, ou se a resposta apontar para uma opção que não existe, o cálculo para com erro e a tela mostra uma mensagem pedindo para revisar as respostas.
1. **Pontos da pergunta** = valor da opção escolhida × peso.
2. **Máximo da pergunta** = maior valor entre as opções × peso.
3. **Score do domínio** = soma dos pontos ÷ soma dos máximos × 100.
4. **Score geral** = média simples dos scores dos domínios.
5. **Arredondamento:** os scores são calculados sem arredondar. A tela mostra o valor arredondado para inteiro (`scoreExibicao`), e a **classificação usa esse valor exibido**, para a nota na tela sempre bater com a legenda (39,6 aparece como 40 e cai em Baixo).
6. **Classificação** (geral e por domínio):

| Score | Classificação |
|---|---|
| 0 a 39 | Crítico |
| 40 a 59 | Baixo |
| 60 a 79 | Médio |
| 80 a 100 | Alto |

7. **Pontos de atenção** = perguntas que não estão na melhor opção, ordenadas pelos **pontos perdidos** ((máximo − valor) × peso), do maior para o menor. No empate, vem primeiro o domínio com menor score; persistindo o empate, vale a ordem das perguntas no questionário. Cada ponto de atenção mostra a `recomendacao` da pergunta.

## Exemplo calculado à mão

Usa [exemplos/questionario.exemplo.json](exemplos/questionario.exemplo.json). Serve de primeiro caso de teste.

| Pergunta | Peso | Resposta | Valor | Pontos | Máximo | Perdidos |
|---|---|---|---|---|---|---|
| backup-01 | 3 | Às vezes | 1 | 3 | 6 | 3 |
| backup-02 | 2 | Sim | 2 | 4 | 4 | 0 |
| acessos-01 | 3 | Não | 0 | 0 | 6 | 6 |
| acessos-02 | 1 | Sim | 2 | 2 | 2 | 0 |

- **Backup e continuidade:** 7 ÷ 10 × 100 = **70 → Médio**
- **Controle de acesso:** 2 ÷ 8 × 100 = **25 → Crítico**
- **Geral:** (70 + 25) ÷ 2 = **47,5**, exibido como **48 → Baixo**
- **Pontos de atenção:** 1º `acessos-01` (6 perdidos), 2º `backup-01` (3 perdidos).

Em Vitest, algo como:

```ts
expect(resultado.dominios[0].score).toBe(70);
expect(resultado.dominios[1].classificacao).toBe("critico");
expect(resultado.scoreGeral).toBe(47.5);
expect(resultado.scoreGeralExibicao).toBe(48);
expect(resultado.pontosDeAtencao.map((p) => p.perguntaId)).toEqual(["acessos-01", "backup-01"]);
```

## Decisões

- **Pergunta sem resposta:** bloqueia o resultado até responder tudo (item 0).
- **"Não se aplica":** não existe no MVP. Se for criada, a pergunta sai do numerador e do denominador do domínio, e esta regra e os testes mudam juntos.
- **Arredondamento:** calcula exato, exibe inteiro e classifica pelo exibido (item 5).
- **Média geral:** simples, cada domínio pesa igual (item 4).
