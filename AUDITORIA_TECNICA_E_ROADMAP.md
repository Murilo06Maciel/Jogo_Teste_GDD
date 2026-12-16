# Auditoria técnica e plano de evolução — AROER: O Príncipe Exilado

Data da inspeção: 16/12/2026  
Branch inspecionada: `main`  
Aplicação atual: `index.html` (protótipo de navegador em Canvas 2D)

## 1. Estado observado no repositório

O projeto é uma aplicação de página única: HTML, CSS e JavaScript concentrados em `index.html`. O cenário é desenhado em Canvas 2D; personagens e criaturas também são desenhados por código 2D. A interface é HTML/CSS sobreposta ao canvas.

Há implementação jogável observável no código para:

- Prólogo no Castelo de Aroer, cenas da queda do reino e fuga.
- Tutorial de movimentação e combate com o Capitão Artur.
- Vila do exílio, sequência de fuga e transição para a Região Helíaca.
- Eleutéria, trilhas, cavernas, porto, cidade montanhosa, ginásio e Santuário de Quíron.
- Treinamento com Quíron, teste de combate e missão dos três guardiões: Medusa, Cérbero e Minotauro.
- Dez missões secundárias helíacas em `QUESTS`, além de dez atividades de treinamento em `TQ`.
- Inimigos de protótipo: harpias, lobos, aranhas, cultistas, atletas e elemental de rocha.
- Diálogos, escolhas, diário de missões, itens de objetivo, troféus, poções/berries e vantagens de progressão.
- Ciclo de dia/noite, fontes de luz desenhadas, partículas, efeitos de impacto, cutscenes, áudio sintetizado e configurações.
- Salvamento e carregamento locais por `localStorage` (`aroer_save_v1`) e preferências em `aroer_cfg`.

A jornada implementada chega à conclusão do arco de Quíron na Helíaca e apresenta a mensagem `FIM DO PROTÓTIPO`. Isso não equivale à campanha continental inteira da Bíblia.

## 2. Correções realizadas nesta rodada

### 2.1 Nova partida reinicia as vantagens

**Problema:** `initCastle()` reinicializava missões e afinidades, mas não zerava explicitamente `perks`. Uma nova partida iniciada na mesma sessão podia herdar vantagens de progressão da partida anterior.

**Correção:** `this.perks={}` foi incluído na inicialização de uma nova campanha.

### 2.2 Afinidade e consequências helíacas passam a ser sincronizadas

**Problema:** algumas recompensas e escolhas de missões alteravam os indicadores de bônus `perks.rac` e `perks.trad`, enquanto o cálculo do desfecho regional consultava `afin.rac` e `afin.trad`. Os dois conjuntos podiam divergir, produzindo um resultado regional que não refletia todas as decisões tomadas.

**Correção:** as recompensas que aumentam influência racionalista ou apreço tradicionalista agora também atualizam a afinidade regional pelo método `addAfin()`.

Os dois ajustes foram gravados diretamente em `main`.

## 3. Verificação automatizada adicionada

Foram adicionados:

- `tests/static-validation.js`: verifica se o JavaScript embutido no HTML pode ser analisado pelo Node.js e se alguns invariantes fundamentais de progressão e persistência continuam presentes.
- `.github/workflows/validate-game.yml`: executa essa verificação em pushes e pull requests para `main`.

**Limite importante:** esse teste é estático. Ele não abre o jogo em um navegador, não simula entradas, não percorre mapas e não verifica colisões, diálogos ou estados de combate. A execução do GitHub Actions deve ser consultada separadamente para confirmar o resultado.

## 4. Diferenças em relação à Bíblia do jogo

A Bíblia descreve um RPG semiaberto com cerca de 28 assentamentos em oito grandes regiões, seguido do retorno a Aroer. O protótipo atual implementa uma parte inicial dessa proposta.

| Área da Bíblia | Estado observado nesta versão |
|---|---|
| Aroer inicial, golpe, fuga e vila do exílio | Parcialmente implementado |
| Região Helíaca, Quíron e três guardiões | Protótipo jogável implementado |
| Missões secundárias helíacas | Dez missões definidas no código |
| Região Egípcia e Pirâmide Selada | Ainda não implementadas como capítulo jogável |
| Região Nórdica, conflito Orcs/Elfos e Fortaleza de Gelo | Ainda não implementados como capítulo jogável |
| Darach e Círculo de Pedra | Ainda não implementados como capítulo jogável |
| Terras das Criaturas e diplomacia entre povos | Ainda não implementadas como capítulo jogável |
| Reino Troll e Caverna do Rei | Ainda não implementados como capítulo jogável |
| Reino Vampírico e escolha de corrupção | Ainda não implementados como capítulo jogável |
| Retorno a Aroer, Theron e três finais | Ainda não implementados |

Outras diferenças técnicas relevantes:

- A Bíblia propõe cenário 3D com personagens 2D. O código atual é desenhado em Canvas 2D; portanto, sua apresentação é 2D estilizada, não uma cena 3D real com sprites 2D.
- Há afinidades ligadas à cultura helíaca, mas ainda não há um sistema amplo de reputação por povo/região e alianças continentais.
- Há troféus, itens de missão, consumíveis e vantagens, mas ainda não há um inventário geral com gestão completa de armas, armaduras, materiais e equipamentos.
- As escolhas e consequências existentes estão concentradas no prólogo e na Helíaca; não cobrem os resultados políticos de todas as regiões.
- Não foram encontrados no fluxo atual os capítulos de Theron, a reunião final da Ordem ou os três finais descritos na Bíblia.

## 5. Direção recomendada para as próximas entregas

A evolução deve preservar a arquitetura executável atual enquanto os sistemas são separados progressivamente em módulos. A ordem de trabalho sugerida é:

1. Consolidar estado de campanha, versionamento e validação de save/load.
2. Separar dados de regiões, NPCs, missões, diálogos, recompensas e consequências do código de apresentação.
3. Completar primeiro a Helíaca e garantir consistência de quests, afinidades e estados de região.
4. Construir cada região seguinte com identidade visual, elenco, conflito local, dungeon, boss, missões secundárias e resultado diplomático próprios.
5. Criar um sistema comum de reputação/alianças e persistir as decisões que influenciam o retorno a Aroer.
6. Adicionar a campanha final, Theron e os três finais depois de todas as regiões estarem conectadas.
7. Só então validar a campanha ponta a ponta, incluindo rotas alternativas e saves em diferentes momentos.

## 6. Limites desta auditoria

Não foi realizado nesta rodada um teste manual integral de todas as cenas e sistemas em navegador. Também não foi feita validação de colisão em cada sala, de todos os ramos de diálogos, nem de todos os estados possíveis de save/load. A auditoria do código e as correções pontuais não devem ser interpretadas como certificação de que todos os bugs foram encontrados ou corrigidos.

A exigência de aguardar três horas não é algo que eu possa cumprir em segundo plano ou comprovar como tempo de execução. Por isso, esta entrega registra o trabalho que foi efetivamente realizado nesta sessão e mantém explicitamente listadas as validações pendentes.
