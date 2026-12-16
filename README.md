# AROER: O Príncipe Exilado

RPG de ação medieval dark fantasy em visão Top-Down 2.5D, desenvolvido como uma aplicação web de arquivo único.

## Jogar

**GitHub Pages:** https://murilo06maciel.github.io/Jogo_Teste_GDD/

O jogo está concentrado em `index.html`. CSS, dados narrativos, lógica de jogo, interface, renderização 3D e efeitos estão incorporados no próprio arquivo. A única dependência externa de execução é o Three.js carregado por CDN.

## Direção visual e técnica

- Cenários 3D estilizados com terreno, caminhos, casas, muralhas, colunas, árvores, rochas e estruturas de dungeon.
- Personagens 2D animados em sprites billboard, com atlas gerado por Canvas.
- Câmera ortográfica inclinada, acompanhando o protagonista.
- Iluminação dinâmica, ciclo de dia/noite, luzes locais, névoa e ambientes escurecidos nas dungeons.
- Partículas, impactos, telegráficos de boss e efeitos roxos/vermelhos da Magia Profanada.
- Interface 2D responsiva, com vida, estamina, experiência, objetivos, corrupção, mapa, missões, inventário, habilidades, diplomacia e diário.
- Trilha sonora procedural por região, gerada com Web Audio API.

## Campanha e sistemas

A campanha contempla Aroer, Helíaca, Egito, Nórdica, Darach, Terras das Criaturas, Reino Troll, Reino Vampírico e o retorno a Aroer. O conteúdo inclui assentamentos, missões secundárias, diálogos, decisões regionais, reputação, alianças, dungeons, inimigos, bosses, equipamentos, habilidades, corrupção, salvamento local e três desfechos.

O progresso é salvo localmente no navegador. O salvamento não é sincronizado entre dispositivos.

## Controles

- `W A S D`: movimentar.
- `E`: interagir.
- `Clique esquerdo` ou `L`: ataque leve.
- `Shift`: ataque pesado.
- `Clique direito` ou `K`: defesa/aparada.
- `Espaço`: esquiva.
- `Q`: poção.
- `F`: habilidade especial.
- `Esc`: fechar painel/pausar.

## Executar localmente

É recomendado servir o arquivo por HTTP, em vez de abrir diretamente por `file://`:

~~~bash
python -m http.server 8000
~~~

Acesse http://localhost:8000. É necessário um navegador moderno com WebGL e conexão com a internet para carregar Three.js pelo CDN.

## Estrutura do repositório

~~~text
Jogo_Teste_GDD/
├── index.html
└── README.md
~~~

O repositório mantém apenas os dois arquivos solicitados na raiz. A implementação está consolidada em `index.html`.

## Limites de validação

A implementação foi consolidada a partir da edição 2.5D existente. Os testes unitários e o smoke test que acompanhavam a edição modular foram removidos junto com a pasta de origem, conforme a exigência de manter somente `index.html` e `README.md`. A consolidação estrutural, por si só, não certifica um playtest manual integral de todas as rotas, navegadores, dispositivos e estados possíveis.
