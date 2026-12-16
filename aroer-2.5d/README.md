# AROER: O Príncipe Exilado — Edição 2.5D

Nova implementação independente do protótipo antigo, baseada na Bíblia do jogo. O projeto original continua na raiz; esta edição está isolada em **aroer-2.5d/**.

## Iniciar

**GitHub Pages:** se o Pages estiver publicado a partir da branch main e da raiz do repositório, abra:

https://murilo06maciel.github.io/Jogo_Teste_GDD/aroer-2.5d/

**Executar localmente:** entre nesta pasta e inicie um servidor HTTP (não abra index.html diretamente por file://):

~~~bash
python -m http.server 8000
~~~

Depois abra http://localhost:8000. O navegador precisa de WebGL e conexão com a internet para carregar Three.js pelo CDN.

## Direção visual e técnica

- Cenário 3D estilizado: terreno, caminhos, casas, muralhas, colunas, árvores, rochas, pirâmides, torres e estruturas das dungeons são malhas 3D.
- Personagens 2D: sprites billboard com atlas gerado por Canvas, quatro direções e quadros de animação. As texturas são geradas no navegador; não há dependência de sprites de terceiros.
- Câmera ortográfica inclinada, acompanhando o protagonista, criando uma composição Top-Down 2.5D.
- Iluminação dinâmica com luz hemisférica, direcional, ciclo dia/noite, tochas, cristais, névoa e ambientes escurecidos nas dungeons.
- VFX em partículas 3D, impactos, avisos de ataque, brilho de objetivos e energia roxa/vermelha para a Magia Profanada.
- Interface 2D para HUD, diário, mapa, missões, equipamentos, habilidades, reputação, menus, diálogos e decisões.
- Trilha ambiente original gerada proceduralmente com Web Audio; cada região seleciona uma paleta sonora diferente.

## Campanha

A rota é Aroer → Helíaca → Região Egípcia → Terras Nórdicas → Darach → Terras das Criaturas → Reino Troll → Reino Vampírico → retorno a Aroer.

A campanha contempla 28 cidades/assentamentos principais nas oito regiões antes do retorno, mais áreas de Aroer revisitadas no capítulo final.

Cada região possui identidade visual, clima, música e arquitetura; conflito social próprio; pista narrativa que liga o conflito à Magia Profanada; duas missões secundárias com objetivos, escolhas e consequências; decisão regional e reputação; dungeon e inimigos próprios.

A Helíaca possui três dungeons separadas: Templo Esquecido (Medusa), Ruínas Subterrâneas (Cérbero) e Labirinto (Minotauro), liberadas após o teste de Quíron. O retorno a Aroer revela Theron e abre a escolha entre Final Heroico, Final Sombrio e Final Neutro.

## Sistemas implementados

- Movimento em oito direções com combate direcional: golpes leves e pesados têm preparação, janela de impacto e recuperação; o ataque só acerta alvos no arco à frente do príncipe.
- Defesa frontal com janela curta de aparagem perfeita, guarda que consome estamina, esquiva com deslocamento e invulnerabilidade temporária; ataques inimigos e chefes são telegrafados no chão.
- IA de aproximação e ataques telegrafados de inimigos e chefes, com fases para confrontos principais.
- Progressão por experiência, níveis, pontos de habilidade e quatro árvores: Espadachim, Guerreiro, Ágil e Poder Sombrio.
- Inventário, armas, armaduras, consumíveis, itens de missão, troféus, moedas, compra e equipamento.
- Missões aceitas no mural, evidências coletáveis no cenário e escolhas de resolução.
- Reputação regional e por facção; descontos de mercador em regiões onde o protagonista é respeitado.
- Alianças persistentes, decisões regionais e cálculo de apoio ao final.
- Escolha vampírica (recusar, aceitar ou caminho intermediário), corrupção e habilidade sombria.
- Salvamento local com versão do estado, pausa e retomada.

## Controles

| Ação | Teclado / mouse |
|---|---|
| Movimento | WASD ou setas |
| Interagir / coletar / falar | E ou Enter |
| Ataque leve | Clique esquerdo ou L |
| Ataque forte | Shift |
| Bloqueio / aparagem | Segurar botão direito ou K; aparagem precisa ser feita no início do golpe inimigo |
| Esquiva | Espaço |
| Poção | Q |
| Poder Profanado | F |
| Mapa | M |
| Inventário | I |
| Diário | J |
| Missões | Tab |
| Menu / pausar | Esc |

Os botões inferiores também aceitam toque em telas compatíveis.

## Testes

Instale Node.js 20+ e execute:

~~~bash
npm test
~~~

A suíte valida regras do núcleo, progressão de região, missões, equipamentos, habilidades, dungeons, bosses, reputação, corrupção, finais, persistência, colisões e consistência dos seletores da interface.

O smoke test de navegador pode ser executado com:

~~~bash
npm install --no-save playwright
npx playwright install chromium
npm run test:browser
~~~

Esse teste inicia um servidor local, abre a página em Chromium, verifica a criação do canvas WebGL, avança a introdução, abre o mapa e grava um save. O GitHub Actions executa testes de núcleo, sintaxe e smoke test em pushes e pull requests.

## Limites conhecidos desta edição

Esta entrega é um jogo web independente e jogável, não uma produção AAA nem um pacote de engine com arte final. A direção visual usa geometria 3D estilizada e sprites procedurais de Canvas; artistas podem substituir as texturas por atlas/GIFs preparados sem reescrever o núcleo. A música é procedural e não usa gravações regionais. O salvamento é local ao navegador, não sincronizado em nuvem.

Os testes automatizados cobrem as regras do núcleo e a sintaxe. Eles não substituem um playtest manual completo de todas as rotas, colisões, resoluções de tela, navegadores e dispositivos.
