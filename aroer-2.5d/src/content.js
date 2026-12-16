export const REGIONS = [
  {
    id:'aroer', name:'Aroer', subtitle:'O reino que você perdeu', chapter:'Prólogo e Capítulo I',
    biome:'medieval', palette:{ground:0x65734a,ground2:0x85905e,water:0x527b88,stone:0xb5a27f,accent:0x9b6b3f,magic:0x8c315e,sky:0x8294a0},
    mood:'orquestral medieval', climate:'Campos, muralhas e torres de pedra',
    settlements:['Capital de Aroer','Valedouro (Cidade Comercial)','Campos de Liria (Cidade Agrícola)','Vigília (Cidade Fronteiriça)'],
    hub:'Castelo de Aroer e a capital', conflict:'O golpe da elite real foi preparado por pessoas que o rei considerava aliadas.',
    clue:'Um selo da Ordem da Nova Coroa aparece em documentos que deveriam existir apenas dentro do castelo.',
    strategy:'A Ordem usa o golpe para controlar as rotas, o conselho e a sucessão de Aroer.',
    mainBoss:{id:'commander',name:'Comandante da Ordem',title:'O homem que fechou os portões',hp:125,kind:'knight',arena:'Pátio do Portão'},
    dungeon:'Criptas do Castelo', enemies:['guarda renegado','assassino da Ordem','mago obscuro'],
    decision:{title:'O que fazer com os refugiados?',options:[
      {id:'shelter',label:'Abrir os celeiros e proteger os refugiados',desc:'O povo recebe abrigo, mas as reservas do castelo diminuem.',effects:{rep:{aroer:2},alliance:['aroer_common'],gold:-15}},
      {id:'order',label:'Priorizar a segurança e as reservas militares',desc:'A guarnição se fortalece; os moradores perdem confiança.',effects:{rep:{aroer:-1},gold:20}},
      {id:'mediate',label:'Negociar uma divisão justa dos recursos',desc:'A decisão exige tempo, mas evita o confronto entre os grupos.',effects:{rep:{aroer:1},alliance:['aroer_council']}}
    ]},
    intro:[
      ['Narrador','Na noite em que as tochas do castelo se apagaram, a guarda deixou de responder ao rei.'],
      ['Rei Aldren','Meu filho, lembre-se: uma coroa só vale alguma coisa quando protege quem vive sob ela.'],
      ['Capitão Artur','Alteza, venha comigo. Há uma passagem pelo jardim. Não confie nos homens que usam o brasão real.'],
      ['Narrador','Artur conduz o príncipe para fora do castelo e fica para trás, segurando o portão. O herdeiro escapa, sem conhecer a extensão da traição.'],
      ['Narrador','Anos depois, sob um nome escolhido por você, o jovem vive na fronteira. A pergunta permanece: quem ordenou a morte do rei?']
    ]
  },
  {
    id:'heliaca',name:'Região Helíaca',subtitle:'Entre a razão e os antigos juramentos',chapter:'Capítulos II a IX',
    biome:'greek',palette:{ground:0x99947e,ground2:0xc3bda6,water:0x347e9b,stone:0xe0d6bc,accent:0x9d8654,magic:0x8d3e9d,sky:0x8aaec2},
    mood:'cordas, lira e percussão antiga',climate:'Templos de pedra clara, montanhas, mar e ruínas',
    settlements:['Eleutéria (Cidade Principal)','Thalassa (Cidade Portuária)','Oros (Cidade Montanhosa e Templária)'],
    hub:'Eleutéria e o Santuário de Quíron',conflict:'Racionalistas e tradicionalistas discutem a origem dos deuses e a responsabilidade pelas ruínas.',
    clue:'Os três guardiões carregam marcas idênticas: uma coroa dentro de um círculo, gravada com Magia Profanada.',
    strategy:'A Ordem amplia uma crise antiga e faz a população culpar as criaturas pelas próprias perdas.',
    bosses:[
      {id:'medusa',name:'Medusa',title:'A guardiã do Templo Esquecido',hp:150,kind:'medusa',arena:'Templo Esquecido'},
      {id:'cerberus',name:'Cérbero',title:'O guardião das Ruínas Subterrâneas',hp:185,kind:'beast',arena:'Ruínas Subterrâneas'},
      {id:'minotaur',name:'Minotauro',title:'O senhor do Labirinto',hp:220,kind:'minotaur',arena:'Labirinto de Cnosso'}
    ],
    mainBoss:{id:'minotaur',name:'Os Três Guardiões',title:'As provas de Quíron',hp:220,kind:'minotaur',arena:'Labirinto de Cnosso'},
    dungeon:'Templo Esquecido, Ruínas Subterrâneas e Labirinto',enemies:['harpia','cultista','estátua viva','aranha de pedra'],
    decision:{title:'Como reconstruir Eleutéria?',options:[
      {id:'reason',label:'Apoiar os racionalistas',desc:'O conselho prioriza provas e investigação, mas tradições são deixadas de lado.',effects:{rep:{heliaca:2,rationalists:2,traditionalists:-1},alliance:['heliaca_academy']}},
      {id:'tradition',label:'Apoiar os tradicionalistas',desc:'Os santuários são preservados, mas o debate fica mais difícil.',effects:{rep:{heliaca:1,traditionalists:2,rationalists:-1},alliance:['heliaca_temple']}},
      {id:'reconcile',label:'Criar um conselho misto',desc:'As duas correntes dividem responsabilidades e aprendem a cooperar.',effects:{rep:{heliaca:2,rationalists:1,traditionalists:1},alliance:['heliaca_united']}}
    ]},
    intro:[
      ['Narrador','Eleutéria deveria ser uma cidade de mármore branco. Agora, ruas inteiras estão cobertas de poeira e silêncio.'],
      ['Moradora Helena','As harpias vieram do alto. Algumas pessoas fugiram; outras foram encontradas imóveis como pedra.'],
      ['Príncipe','Não sei como enfrentar criaturas assim. Preciso de alguém que conheça o combate.'],
      ['Nikos','Procure Quíron em Oros. Ele não aceita qualquer aprendiz, mas talvez aceite alguém que saiba ouvir.']
    ]
  },
  {
    id:'egypt',name:'Região do Rio Vermelho',subtitle:'A memória das águas',chapter:'Capítulo X',
    biome:'desert',palette:{ground:0xc6a46d,ground2:0xe0c58c,water:0x4a8490,stone:0xd6bd8d,accent:0x9d6936,magic:0x922b51,sky:0xd4a878},
    mood:'percussão e sopros antigos',climate:'Dunas, margens de rio, obeliscos e cidades de pedra',
    settlements:['Aket (Porto do Rio)','Menat (Cidade dos Escribas)','Neb-Khem (Cidade dos Templos)'],
    hub:'Aket e o templo das margens',conflict:'Uma memória antiga sobre um estrangeiro e as águas alteradas faz o povo desconfiar de quem chega de fora.',
    clue:'Uma placa na pirâmide diz que a desconfiança foi cultivada para impedir qualquer frente comum.',
    strategy:'A Ordem explora a memória coletiva, altera registros e força a reabertura da Pirâmide Selada.',
    mainBoss:{id:'pharaoh',name:'Faraó Mumificado',title:'O guardião que foi despertado à força',hp:245,kind:'pharaoh',arena:'Câmara do Sarcófago'},
    dungeon:'Pirâmide Selada',enemies:['múmia','sacerdote corrompido','guardião de pedra','escaravelho do deserto'],
    decision:{title:'Como lidar com os estrangeiros e os registros?',options:[
      {id:'open',label:'Abrir os arquivos e acolher visitantes',desc:'A confiança aumenta, mas parte da população teme perder suas tradições.',effects:{rep:{egypt:2,scholars:1},alliance:['egypt_open']}},
      {id:'guard',label:'Manter os registros sob guarda local',desc:'A comunidade se sente protegida, mas a suspeita permanece.',effects:{rep:{egypt:1,elders:1},alliance:['egypt_guardians']}},
      {id:'trial',label:'Criar uma investigação pública',desc:'Moradores e viajantes apresentam provas em igualdade.',effects:{rep:{egypt:2,scholars:1,elders:1},alliance:['egypt_council']}}
    ]},
    intro:[
      ['Escriba Nefru','O rio escureceu em trechos que nossos avós chamavam de intocáveis. Ninguém sabe explicar as tempestades.'],
      ['Príncipe','Não vim impor uma crença. Vim descobrir quem se beneficia com o medo.'],
      ['Nefru','Então procure a Pirâmide Selada. O selo foi violado por mãos recentes.']
    ]
  },
  {
    id:'nordic',name:'Terras Nórdicas',subtitle:'A guerra que ninguém lembra como começou',chapter:'Capítulo XI',
    biome:'snow',palette:{ground:0x9caebb,ground2:0xd5e0e7,water:0x4c7891,stone:0x9aa9b1,accent:0x6f8290,magic:0x813c77,sky:0x9bb5c8},
    mood:'percussão pesada e cordas nórdicas',climate:'Neve, pinheiros, madeira, gelo e fortificações',
    settlements:['Skall (Vila Orc)','Eirholm (Cidade Élfica)','Hrafn (Fortaleza de Fronteira)','Frostgard (Cidade das Montanhas)'],
    hub:'Campo de trégua entre Orcs e Elfos',conflict:'Orcs e Elfos estão em guerra; ambos acreditam que o outro atacou primeiro.',
    clue:'Ordens contraditórias foram copiadas com o mesmo selo da Ordem da Nova Coroa.',
    strategy:'A guerra elimina lideranças e consome recursos que poderiam proteger a região dos gigantes.',
    mainBoss:{id:'icegiant',name:'Gigante de Gelo Supremo',title:'O despertar sob a Fortaleza de Gelo',hp:290,kind:'giant',arena:'Coração da Fortaleza de Gelo'},
    dungeon:'Fortaleza de Gelo',enemies:['guerreiro corrompido','gigante menor','lobo branco','sentinela de gelo'],
    decision:{title:'Como encerrar a guerra?',options:[
      {id:'orcs',label:'Firmar um pacto com os clãs Orcs',desc:'Os orcs oferecem força militar; os elfos exigem garantias.',effects:{rep:{nordic:1,orcs:2,elves:-1},alliance:['orcs']}},
      {id:'elves',label:'Apoiar o conselho Élfico',desc:'Os elfos compartilham mapas antigos; os orcs se sentem isolados.',effects:{rep:{nordic:1,elves:2,orcs:-1},alliance:['elves']}},
      {id:'truce',label:'Provar a fraude e mediar uma trégua',desc:'Ambos perdem parte do orgulho, mas salvam suas aldeias.',effects:{rep:{nordic:2,orcs:1,elves:1},alliance:['nordic_united']}}
    ]},
    intro:[
      ['Batedora Runa','Dois ataques foram atribuídos aos mesmos clãs. Os relatos não combinam com as trilhas.'],
      ['Príncipe','Alguém está escrevendo a história desta guerra por vocês.'],
      ['Runa','A Fortaleza de Gelo voltou a emitir luz. Os gigantes estão acordando.']
    ]
  },
  {
    id:'darach',name:'Darach',subtitle:'A floresta guarda os nomes esquecidos',chapter:'Capítulo XII',
    biome:'forest',palette:{ground:0x324d3b,ground2:0x56734d,water:0x345c58,stone:0x817d69,accent:0x9c8050,magic:0x8d315e,sky:0x63776d},
    mood:'cordas celtas, flautas e tambores suaves',climate:'Bosques enevoados, ruínas cobertas de musgo e círculos de pedra',
    settlements:['Caer Dûn (Aldeia Druídica)','Brannoc (Vila dos Lenhadores)','Círculo de Pedra (Santuário Antigo)'],
    hub:'Caer Dûn e o Círculo de Pedra',conflict:'Um antigo druida acredita que só a força sobrenatural pode impedir a destruição da floresta.',
    clue:'Registros mostram que a Ordem encontrou a corrupção já existente e ampliou seus efeitos.',
    strategy:'A Ordem usa um conflito espiritual antigo como laboratório para a Magia Profanada.',
    mainBoss:{id:'darach',name:'Darach, o Druida Corrompido',title:'O guardião que confundiu proteção com domínio',hp:275,kind:'druid',arena:'Coração do Círculo de Pedra'},
    dungeon:'Círculo de Pedra',enemies:['lobo espectral','bruxa do musgo','esqueleto errante','espírito corrompido'],
    decision:{title:'O que deve acontecer com a floresta?',options:[
      {id:'purify',label:'Purificar as fontes e devolver o controle aos druidas',desc:'O equilíbrio retorna lentamente; a reconstrução será difícil.',effects:{rep:{darach:2,druids:2},alliance:['darach_druids']}},
      {id:'bind',label:'Conter a energia com os guardiões antigos',desc:'A floresta fica segura, mas continua dependente de um selo.',effects:{rep:{darach:1,druids:1},alliance:['darach_wardens']}},
      {id:'leave',label:'Deixar que cada aldeia decida',desc:'A autonomia é respeitada, mas a região segue fragmentada.',effects:{rep:{darach:0},alliance:[]}}
    ]},
    intro:[
      ['Druida Awen','Darach dizia que queria proteger a mata. Depois passou a exigir obediência de tudo que crescia.'],
      ['Príncipe','A Ordem não criou todas as feridas. Ela descobriu como mantê-las abertas.'],
      ['Awen','O círculo está ativo. Há vozes presas entre as pedras.']
    ]
  },
  {
    id:'creatures',name:'Terras das Criaturas',subtitle:'Seis povos, uma mentira e muitas fronteiras',chapter:'Capítulo XIII',
    biome:'fae',palette:{ground:0x52765c,ground2:0x82a177,water:0x397d8d,stone:0xb1ad91,accent:0x9a8a55,magic:0x4ba7a2,sky:0x91b6a7},
    mood:'temas próprios por povo, flautas e sinos',climate:'Bosques élficos, forjas anãs, pântanos goblins, lagos e jardins feéricos',
    settlements:['Aelwen (Reino Élfico)','Khaz-Dûm (Cidade dos Anões)','Torga (Território Goblin)','Lúmora (Domínio das Fadas)','Niméa (Território das Sereias)','Pedralume (Comunidade dos Gnomos)'],
    hub:'Conselho das Seis Comunidades',conflict:'Um ataque atribuído aos goblins leva os elfos a retaliar; anões e sereias também acusam vizinhos.',
    clue:'O projétil encontrado tem a marca de uma oficina da Ordem, não de qualquer povo local.',
    strategy:'A Ordem fabrica provas para fazer uma sociedade culpar a outra e impedir uma aliança continental.',
    mainBoss:{id:'broker',name:'Mestre dos Selos',title:'O falsificador da guerra',hp:260,kind:'occult',arena:'Arquivo das Fronteiras'},
    dungeon:'Arquivo das Fronteiras',enemies:['sentinela élfica','autômato anão','batedor goblin','guardião feérico','eco das águas'],
    decision:{title:'Qual será o futuro das Seis Comunidades?',options:[
      {id:'unite',label:'Unir os seis povos em um conselho',desc:'A negociação é difícil, mas cria uma aliança duradoura.',effects:{rep:{creatures:3,elves:1,dwarves:1,goblins:1,fae:1,merfolk:1,gnomes:1},alliance:['creature_union']}},
      {id:'side',label:'Apoiar apenas um dos lados',desc:'Uma comunidade ganha proteção e outras guardam ressentimento.',effects:{rep:{creatures:1,elves:1},alliance:['creature_bloc']}},
      {id:'withdraw',label:'Não intervir no conflito',desc:'As sociedades mantêm autonomia, mas a desconfiança continua.',effects:{rep:{creatures:-1},alliance:[]}}
    ]},
    intro:[
      ['Gnomo Orin','O mapa foi copiado. O selo, não. Há uma diferença que ninguém quis observar.'],
      ['Príncipe','Mostre-me a diferença. Não vou condenar um povo por uma prova falsificada.'],
      ['Orin','Então reúna os seis representantes. A verdade precisa de testemunhas.']
    ]
  },
  {
    id:'troll',name:'Reino Troll',subtitle:'A força não precisa ser a única lei',chapter:'Capítulo XIV',
    biome:'rock',palette:{ground:0x625c52,ground2:0x81796a,water:0x344f58,stone:0x8d887d,accent:0x9b7048,magic:0x9b315c,sky:0x797d7d},
    mood:'tambores graves e percussão de pedra',climate:'Montanhas gigantes, cavernas, rocha exposta e fortalezas brutais',
    settlements:['Gor-Khal (Clã da Rocha)','Mordrak (Clã da Ponte)','Caverna do Rei (Salão dos Clãs)'],
    hub:'Assembleia dos Clãs',conflict:'Os clãs seguem a lei do mais forte; rumores e disputas alimentam uma guerra que já existia antes da Ordem.',
    clue:'A Ordem eliminou líderes rivais e espalhou mensagens falsas para aumentar o caos.',
    strategy:'A organização apenas empurra uma sociedade já instável em direção ao colapso.',
    mainBoss:{id:'trollking',name:'Rei Troll',title:'A força que esqueceu o povo',hp:330,kind:'troll',arena:'Caverna do Rei'},
    dungeon:'Caverna do Rei',enemies:['troll menor','guerreiro de clã','morcego de caverna','brutamontes'],
    decision:{title:'Que lei deve orientar os clãs?',options:[
      {id:'balance',label:'Criar um conselho entre os três clãs',desc:'Nenhum clã domina sozinho; acordos terão de ser renovados.',effects:{rep:{troll:2,rockclan:1,bridgeclan:1},alliance:['troll_council']}},
      {id:'dominate',label:'Reconhecer o clã mais forte como soberano',desc:'A ordem chega rápido, mas a brutalidade é legitimada.',effects:{rep:{troll:1,rockclan:2,bridgeclan:-2},alliance:['troll_strong']}},
      {id:'ignore',label:'Deixar os clãs resolverem a disputa',desc:'O protagonista não impõe uma lei; o conflito permanece.',effects:{rep:{troll:-1},alliance:[]}}
    ]},
    intro:[
      ['Chefe Ghor','A força decide. Sempre decidiu. Mas agora os chefes desaparecem antes dos desafios.'],
      ['Príncipe','Alguém está escolhendo quem pode chegar ao poder.'],
      ['Ghor','Então entre na caverna e descubra quem segura as correntes.']
    ]
  },
  {
    id:'vampiric',name:'Reino Vampírico',subtitle:'A eternidade tem um preço',chapter:'Capítulo XV',
    biome:'gothic',palette:{ground:0x282b38,ground2:0x454151,water:0x313b52,stone:0x5c5866,accent:0x8e394b,magic:0x9f255d,sky:0x34344a},
    mood:'coral sombrio, órgão e cordas graves',climate:'Ruas vazias, névoa, castelos decadentes e túneis',
    settlements:['Vespera (Vila da Névoa)','Castelo Noctis (Sede do Lorde Vampiro)'],
    hub:'Vespera e o Castelo Noctis',conflict:'O antigo governante transformou servos e habitantes em vampiros ao buscar vida eterna.',
    clue:'Os registros da Ordem mostram experimentos antigos e revelam que o Lorde Vampiro coopera por interesse próprio.',
    strategy:'A Ordem trata o reino como campo de experimentos, mas o Lorde Vampiro deseja poder por conta própria.',
    mainBoss:{id:'vampire',name:'Lorde Vampiro',title:'O rei que não aceita o fim',hp:350,kind:'vampire',arena:'Salão da Noite Eterna'},
    dungeon:'Covil Vampírico e Castelo Noctis',enemies:['vampiro menor','servo hipnotizado','morcego espectral','cavaleiro noturno'],
    decision:{title:'Como responder à oferta do Lorde Vampiro?',options:[
      {id:'refuse',label:'Recusar o poder vampírico',desc:'Você preserva sua humanidade e enfrenta o Lorde sem essa força.',effects:{corruption:-10,rep:{vampiric:2},alliance:['vampiric_free']}},
      {id:'accept',label:'Aceitar o poder oferecido',desc:'Você recebe habilidades sombrias, mas sua corrupção aumenta muito.',effects:{corruption:35,rep:{vampiric:1},alliance:['vampiric_blood']}},
      {id:'balance',label:'Aceitar apenas uma parte e impor limites',desc:'Você recebe uma habilidade e assume o custo de resistir à corrupção.',effects:{corruption:12,rep:{vampiric:2},alliance:['vampiric_balance']}}
    ]},
    intro:[
      ['Lorde Vampiro','Você atravessou reinos divididos e ainda acredita que pode mudar alguma coisa?'],
      ['Príncipe','Não confunda cansaço com desistência.'],
      ['Lorde Vampiro','Posso lhe dar força. Mas cada poder pede algo em troca.']
    ]
  },
  {
    id:'return',name:'Aroer Corrompida',subtitle:'O trono não é o fim da jornada',chapter:'Capítulo Final',
    biome:'corrupt',palette:{ground:0x26242d,ground2:0x42333b,water:0x392c43,stone:0x5a505b,accent:0x8e334c,magic:0x9b245b,sky:0x292631},
    mood:'tema da Magia Profanada, coral e metais graves',climate:'Capital silenciosa, muralhas feridas, criptas e palácio tomado',
    settlements:['Capital de Aroer (Retorno)','Criptas Reais e Castelo de Aroer'],
    hub:'Castelo de Aroer',conflict:'A Ordem governa pelo medo; os quatro nobres se reúnem no salão do trono.',
    clue:'Os registros finais revelam que Theron manipulou o golpe, a Ordem e os conflitos do continente.',
    strategy:'Theron não criou todas as disputas. Descobriu como utilizá-las.',
    mainBoss:{id:'theron',name:'Lorde Theron',title:'O arquiteto da Magia Profanada',hp:480,kind:'theron',arena:'Sala do Trono de Aroer'},
    dungeon:'Criptas Reais e Castelo de Aroer',enemies:['guarda real controlado','mago obscuro','assassino da Ordem','criatura invocada'],
    decision:{title:'O que fazer com o poder e o trono?',options:[
      {id:'heroic',label:'Reconstruir o reino com um conselho e os povos aliados',desc:'O poder é distribuído e os sobreviventes participam da reconstrução.',effects:{ending:'heroic'}},
      {id:'dark',label:'Concentrar o poder para impedir novos conflitos',desc:'A paz é imposta pela força, e o príncipe assume o risco de se tornar aquilo que combate.',effects:{ending:'dark'}},
      {id:'neutral',label:'Recusar a coroa e deixar o futuro em aberto',desc:'O príncipe impede um novo governante absoluto, mas não resolve todas as divisões.',effects:{ending:'neutral'}}
    ]},
    intro:[
      ['Lorde Malrick','Os reinos estão enfraquecidos. As guerras funcionaram.'],
      ['Lorde Velor','As tropas estão prontas para ocupar o que restou.'],
      ['Lady Velka','E o povo ainda acredita que escolheu seus próprios inimigos.'],
      ['Lorde Theron','Vocês confundiram o instrumento com o propósito. A Ordem foi útil, nada mais.'],
      ['Narrador','A energia roxa e vermelha toma o salão. Malrick, Velor e Velka caem. Theron se volta para o príncipe.'],
      ['Lorde Theron','Você sobreviveu. Melhor ainda. Agora pode ver o mundo como ele realmente é.']
    ]
  }
];

export const NPCS = [
  {id:'artur',name:'Capitão Artur',role:'mentor',region:'aroer',x:-5,z:4,lines:['A espada é uma ferramenta. O motivo pelo qual você a ergue é que decide o que ela significa.','Eu descobri que a guarda havia sido comprada. Não consegui salvar o rei, mas posso salvar você.']},
  {id:'aldren',name:'Rei Aldren',role:'royal',region:'aroer',x:0,z:-5,lines:['Uma coroa só vale alguma coisa quando protege quem vive sob ela.']},
  {id:'leandro',name:'Leandro',role:'scholar',region:'heliaca',x:5,z:-2,lines:['Evêmero defendia que muitos deuses eram homens lembrados como divinos. Aqui, essa ideia divide famílias.']},
  {id:'quiron',name:'Quíron',role:'mentor',region:'heliaca',x:-4,z:3,lines:['Se você não sabe por que luta, qualquer motivo serve para te quebrar.','O treino não termina quando você vence. Termina quando sabe escolher não lutar.']},
  {id:'helena',name:'Helena',role:'healer',region:'heliaca',x:1,z:5,lines:['Meu noivo foi petrificado. A Lótus de Pedra pode ajudar, mas a caverna está ocupada.']},
  {id:'nefru',name:'Nefru, Escriba',role:'scholar',region:'egypt',x:-3,z:2,lines:['A história do rio escuro é antiga. A Ordem usa essa memória para isolar quem chega.']},
  {id:'runa',name:'Runa, Batedora',role:'scout',region:'nordic',x:3,z:-4,lines:['Os relatos dos ataques se contradizem. A guerra está sendo alimentada por alguém.']},
  {id:'awen',name:'Awen, Druida',role:'druid',region:'darach',x:4,z:3,lines:['A floresta observa. O que foi quebrado não precisa ser dominado para ser curado.']},
  {id:'orin',name:'Orin, Gnomo',role:'inventor',region:'creatures',x:0,z:3,lines:['A marca da oficina foi copiada de forma errada. A prova pode ser examinada.']},
  {id:'ghor',name:'Ghor, Chefe de Clã',role:'leader',region:'troll',x:-4,z:2,lines:['A força decide quem fala. Talvez esteja na hora de descobrir se ela também pode ouvir.']},
  {id:'vampire',name:'Lorde Vampiro',role:'boss',region:'vampiric',x:4,z:-2,lines:['Você pode continuar fraco ou aceitar o poder que o mundo exige.']},
  {id:'theron',name:'Lorde Theron',role:'boss',region:'return',x:0,z:-4,lines:['O mundo já sabia destruir a si mesmo. Eu apenas removi os obstáculos.']}
];

export const SIDE_QUESTS = [
  {id:'ar1',region:'aroer',giver:'Mira',title:'O Pão da Fronteira',desc:'Leve mantimentos aos refugiados e descubra quem desviou a carga.',objective:'Entregue os mantimentos no acampamento e confronte o intendente.',choices:[
    {id:'share',label:'Dividir a carga com as famílias',effects:{rep:{aroer:2},alliance:['aroer_common'],gold:10}},
    {id:'expose',label:'Entregar o intendente ao conselho',effects:{rep:{aroer:1},alliance:['aroer_council'],gold:15}}
  ],reward:{xp:35,gold:20,item:'Broche de Aldren'}},
  {id:'ar2',region:'aroer',giver:'Ferreiro Tomas',title:'A Marca no Aço',desc:'Investigue uma encomenda militar com o selo da Ordem.',objective:'Colete duas provas na oficina e no posto de guarda.',choices:[
    {id:'publish',label:'Tornar as provas públicas',effects:{rep:{aroer:2},alliance:['aroer_council']}},
    {id:'secret',label:'Guardar as provas para o momento certo',effects:{rep:{aroer:1},gold:20}}
  ],reward:{xp:45,gold:15,item:'Espada de Guarda'}},
  {id:'he1',region:'heliaca',giver:'Leandro',title:'O Diário de Evêmero',desc:'Recupere um diário que questiona a origem divina dos antigos reis.',objective:'Encontre o diário na biblioteca inundada.',choices:[
    {id:'public',label:'Compartilhar com as duas escolas',effects:{rep:{heliaca:2,rationalists:1,traditionalists:1},alliance:['heliaca_united']}},
    {id:'academy',label:'Entregar somente à Academia',effects:{rep:{rationalists:2,traditionalists:-1},alliance:['heliaca_academy']}}
  ],reward:{xp:45,gold:20,item:'Diário de Evêmero'}},
  {id:'he2',region:'heliaca',giver:'Helena',title:'A Lótus de Pedra',desc:'Recupere a flor que pode devolver movimento ao seu noivo petrificado.',objective:'Encontre a Lótus na caverna das aranhas.',choices:[
    {id:'cure',label:'Usar a flor no tratamento',effects:{rep:{heliaca:2},alliance:['heliaca_healers']}},
    {id:'study',label:'Permitir que os estudiosos a pesquisem',effects:{rep:{rationalists:1},gold:30}}
  ],reward:{xp:55,gold:25,item:'Lótus de Pedra'}},
  {id:'eg1',region:'egypt',giver:'Nefru',title:'As Páginas do Rio',desc:'Recupere registros sobre as alterações do rio e prove que foram recentes.',objective:'Reúna três páginas no cais, no arquivo e na margem.',choices:[
    {id:'open',label:'Publicar os registros',effects:{rep:{egypt:2,scholars:1},alliance:['egypt_open']}},
    {id:'elders',label:'Deixar os anciãos apresentarem a descoberta',effects:{rep:{egypt:2,elders:1},alliance:['egypt_council']}}
  ],reward:{xp:55,gold:25,item:'Mapa das Margens'}},
  {id:'eg2',region:'egypt',giver:'Heba',title:'A Caravana Desaparecida',desc:'Encontre a caravana que desapareceu durante uma tempestade anormal.',objective:'Resgate o grupo perto das dunas e recolha a caixa de remédios.',choices:[
    {id:'locals',label:'Devolver tudo à vila',effects:{rep:{egypt:2},alliance:['egypt_open']}},
    {id:'temple',label:'Reservar uma parte para os guardiões do templo',effects:{rep:{elders:2},alliance:['egypt_guardians']}}
  ],reward:{xp:50,gold:30,item:'Kit de Ervas'}},
  {id:'no1',region:'nordic',giver:'Runa',title:'Pegadas Incompatíveis',desc:'Compare as trilhas dos ataques atribuídos aos orcs e aos elfos.',objective:'Colete evidências nos dois acampamentos.',choices:[
    {id:'truth',label:'Apresentar a fraude aos dois líderes',effects:{rep:{nordic:2,orcs:1,elves:1},alliance:['nordic_united']}},
    {id:'orcs',label:'Entregar o relatório aos orcs',effects:{rep:{orcs:2,elves:-1},alliance:['orcs']}},
    {id:'elves',label:'Entregar o relatório aos elfos',effects:{rep:{elves:2,orcs:-1},alliance:['elves']}}
  ],reward:{xp:60,gold:25,item:'Broche da Trégua'}},
  {id:'no2',region:'nordic',giver:'Bryn',title:'A Ponte Congelada',desc:'Repare a passagem usada por aldeões de ambos os lados.',objective:'Encontre madeira seca e proteja os trabalhadores.',choices:[
    {id:'both',label:'Construir uma passagem comum',effects:{rep:{nordic:2,orcs:1,elves:1},alliance:['nordic_united']}},
    {id:'fort',label:'Fortificar somente o lado aliado',effects:{rep:{nordic:1},alliance:['nordic_fortress']}}
  ],reward:{xp:55,gold:30,item:'Manto de Lã'}},
  {id:'da1',region:'darach',giver:'Awen',title:'As Vozes do Carvalho',desc:'Encontre três fragmentos de memória presos às raízes.',objective:'Recolha os fragmentos sem destruir o círculo menor.',choices:[
    {id:'free',label:'Libertar as memórias',effects:{rep:{darach:2,druids:2},alliance:['darach_druids'],corruption:-5}},
    {id:'seal',label:'Selar o círculo para evitar risco imediato',effects:{rep:{darach:1},alliance:['darach_wardens']}}
  ],reward:{xp:60,gold:20,item:'Semente Antiga'}},
  {id:'da2',region:'darach',giver:'Bren',title:'O Lenhador e o Espírito',desc:'Investigue por que a mata está atacando uma aldeia de lenhadores.',objective:'Encontre a árvore ferida e converse com o espírito.',choices:[
    {id:'truce',label:'Mediar uma nova rota de coleta',effects:{rep:{darach:2},alliance:['darach_druids']}},
    {id:'ban',label:'Proibir a coleta naquela área',effects:{rep:{druids:1},alliance:['darach_wardens']}}
  ],reward:{xp:45,gold:25,item:'Amuleto de Folha'}},
  {id:'cr1',region:'creatures',giver:'Orin',title:'A Flecha Falsificada',desc:'Investigue a arma que provocou o confronto entre elfos e goblins.',objective:'Encontre a oficina escondida e compare o selo da flecha.',choices:[
    {id:'all',label:'Revelar a fraude no conselho das seis comunidades',effects:{rep:{creatures:3,elves:1,goblins:1,dwarves:1,fae:1,merfolk:1,gnomes:1},alliance:['creature_union']}},
    {id:'hide',label:'Esconder a origem para evitar tumulto',effects:{rep:{creatures:0},alliance:[]}}
  ],reward:{xp:70,gold:35,item:'Selo de Oficina'}},
  {id:'cr2',region:'creatures',giver:'Niméa',title:'A Fonte das Sereias',desc:'Proteja um lago sagrado sem expulsar os viajantes que dependem dele.',objective:'Desative a máquina que contamina a água.',choices:[
    {id:'shared',label:'Criar uma guarda compartilhada',effects:{rep:{creatures:2,merfolk:2,gnomes:1},alliance:['creature_union']}},
    {id:'sealed',label:'Fechar o lago aos forasteiros',effects:{rep:{merfolk:2,creatures:-1},alliance:['merfolk']}}
  ],reward:{xp:60,gold:25,item:'Pérola Serena'}},
  {id:'tr1',region:'troll',giver:'Ghor',title:'Os Três Desafios',desc:'Recupere os símbolos dos três clãs sem tomar os seus territórios.',objective:'Recupere os estandartes na encosta, na ponte e na caverna.',choices:[
    {id:'council',label:'Convocar o conselho dos três clãs',effects:{rep:{troll:2,rockclan:1,bridgeclan:1},alliance:['troll_council']}},
    {id:'champion',label:'Entregar os símbolos ao campeão mais forte',effects:{rep:{rockclan:2,bridgeclan:-2},alliance:['troll_strong']}}
  ],reward:{xp:70,gold:30,item:'Insígnia dos Clãs'}},
  {id:'tr2',region:'troll',giver:'Mog',title:'A Mina Silenciada',desc:'Descubra por que trabalhadores abandonaram uma mina.',objective:'Encontre o mecanismo e liberte a saída.',choices:[
    {id:'workers',label:'Garantir voz aos trabalhadores',effects:{rep:{troll:2},alliance:['troll_council']}},
    {id:'chief',label:'Entregar a mina ao chefe local',effects:{rep:{rockclan:2},alliance:['troll_strong']}}
  ],reward:{xp:50,gold:35,item:'Minério de Basalto'}},
  {id:'va1',region:'vampiric',giver:'Irena',title:'Os Registros da Noite',desc:'Descubra como o antigo governante transformou os habitantes.',objective:'Encontre os três registros no arquivo do castelo.',choices:[
    {id:'release',label:'Libertar os servos hipnotizados',effects:{rep:{vampiric:2},alliance:['vampiric_free'],corruption:-5}},
    {id:'study',label:'Usar os registros para compreender a transformação',effects:{rep:{vampiric:1},alliance:['vampiric_balance']}}
  ],reward:{xp:70,gold:30,item:'Registro da Primeira Noite'}},
  {id:'va2',region:'vampiric',giver:'Dorian',title:'A Vila que Ainda Respira',desc:'Encontre sobreviventes humanos escondidos sob a vila.',objective:'Abra a passagem e escolte os sobreviventes ao abrigo.',choices:[
    {id:'protect',label:'Proteger os sobreviventes',effects:{rep:{vampiric:2},alliance:['vampiric_free'],corruption:-5}},
    {id:'trade',label:'Negociar abrigo em troca de informações',effects:{rep:{vampiric:1},gold:25,alliance:['vampiric_balance']}}
  ],reward:{xp:65,gold:25,item:'Chave dos Túneis'}},
  {id:'re1',region:'return',giver:'Mira',title:'As Portas de Aroer',desc:'Abra rotas seguras para os aliados que atenderam ao chamado.',objective:'Ative os marcos de entrada da capital.',choices:[
    {id:'allies',label:'Coordenar a chegada de todos os aliados',effects:{rep:{aroer:3},alliance:['final_allies']}},
    {id:'local',label:'Priorizar os moradores da capital',effects:{rep:{aroer:2},alliance:['final_citizens']}}
  ],reward:{xp:80,gold:50,item:'Chave do Castelo'}},
  {id:'re2',region:'return',giver:'Guardião das Criptas',title:'O Nome de Artur',desc:'Recupere o registro que revela o destino do Capitão Artur.',objective:'Encontre o diário de custódia nas criptas reais.',choices:[
    {id:'remember',label:'Ler o registro e honrar a memória de Artur',effects:{rep:{aroer:2},corruption:-5,alliance:['artur_memory']}},
    {id:'conceal',label:'Guardar o registro até depois da guerra',effects:{rep:{aroer:1},alliance:[]}}
  ],reward:{xp:90,gold:40,item:'Medalha de Artur'}}
];

export const CHAPTERS = [
  'Prólogo: A Queda de Aroer','Capítulo I: Herdeiro sem Nome','Capítulo II: A Região Helíaca',
  'Capítulo III: O Treinamento de Quíron','Capítulo IV: O Julgamento de Quíron',
  'Capítulos V a VII: Os Três Guardiões','Capítulo VIII: O Retorno a Quíron',
  'Capítulo IX: O Próximo Destino','Capítulo X: O Rio Vermelho','Capítulo XI: As Terras Nórdicas',
  'Capítulo XII: Darach','Capítulo XIII: As Terras das Criaturas','Capítulo XIV: O Reino Troll',
  'Capítulo XV: O Reino Vampírico','Capítulo Final: O Retorno a Aroer'
];

export const ENEMY_LIBRARY = {
  'guarda renegado':{hp:40,damage:8,kind:'knight',xp:12},
  'assassino da Ordem':{hp:36,damage:10,kind:'rogue',xp:14},
  'mago obscuro':{hp:42,damage:9,kind:'mage',xp:16},
  harpia:{hp:35,damage:8,kind:'harpy',xp:12},
  cultista:{hp:38,damage:9,kind:'cultist',xp:13},
  'estátua viva':{hp:52,damage:11,kind:'stone',xp:16},
  'aranha de pedra':{hp:43,damage:9,kind:'spider',xp:14},
  múmia:{hp:48,damage:10,kind:'mummy',xp:14},
  'sacerdote corrompido':{hp:45,damage:10,kind:'mage',xp:16},
  'guardião de pedra':{hp:62,damage:12,kind:'stone',xp:18},
  'escaravelho do deserto':{hp:32,damage:8,kind:'beast',xp:11},
  'guerreiro corrompido':{hp:50,damage:11,kind:'knight',xp:15},
  'gigante menor':{hp:75,damage:14,kind:'giant',xp:24},
  'lobo branco':{hp:38,damage:9,kind:'wolf',xp:13},
  'sentinela de gelo':{hp:55,damage:12,kind:'stone',xp:18},
  'lobo espectral':{hp:40,damage:10,kind:'wolf',xp:15},
  'bruxa do musgo':{hp:43,damage:10,kind:'mage',xp:17},
  'esqueleto errante':{hp:38,damage:9,kind:'skeleton',xp:13},
  'espírito corrompido':{hp:46,damage:11,kind:'spirit',xp:17},
  'sentinela élfica':{hp:48,damage:10,kind:'elf',xp:14},
  'autômato anão':{hp:64,damage:12,kind:'dwarf',xp:20},
  'batedor goblin':{hp:36,damage:9,kind:'goblin',xp:13},
  'guardião feérico':{hp:45,damage:10,kind:'fae',xp:16},
  'eco das águas':{hp:42,damage:10,kind:'merfolk',xp:15},
  'troll menor':{hp:66,damage:13,kind:'troll',xp:19},
  'guerreiro de clã':{hp:54,damage:12,kind:'troll',xp:16},
  'morcego de caverna':{hp:30,damage:8,kind:'beast',xp:10},
  brutamontes:{hp:72,damage:14,kind:'troll',xp:21},
  'vampiro menor':{hp:50,damage:12,kind:'vampire',xp:17},
  'servo hipnotizado':{hp:42,damage:9,kind:'knight',xp:13},
  'morcego espectral':{hp:34,damage:9,kind:'beast',xp:12},
  'cavaleiro noturno':{hp:62,damage:13,kind:'vampire',xp:20},
  'guarda real controlado':{hp:52,damage:12,kind:'knight',xp:17},
  'criatura invocada':{hp:58,damage:13,kind:'spirit',xp:20}
};

export const BOSS_LIBRARY = {
  commander:{name:'Comandante da Ordem',kind:'knight',phases:2,quote:'O rei confiou em homens que já haviam escolhido outro senhor.'},
  medusa:{name:'Medusa',kind:'medusa',phases:2,quote:'Não fui eu quem transformou esta cidade em ruína. A cidade já havia esquecido como ouvir.'},
  cerberus:{name:'Cérbero',kind:'beast',phases:2,quote:'A corrente guarda uma porta que vocês abriram sem compreender.'},
  minotaur:{name:'Minotauro',kind:'minotaur',phases:2,quote:'O labirinto não foi feito para prender apenas monstros.'},
  pharaoh:{name:'Faraó Mumificado',kind:'pharaoh',phases:2,quote:'Eu fui selado para proteger este mundo. Vocês abriram o caminho para algo pior.'},
  icegiant:{name:'Gigante de Gelo Supremo',kind:'giant',phases:2,quote:'A guerra... nunca termina... enquanto alguém lucrar com ela.'},
  darach:{name:'Darach, o Druida Corrompido',kind:'druid',phases:3,quote:'Eles chamam de corrupção. Eu chamo de evolução.'},
  broker:{name:'Mestre dos Selos',kind:'occult',phases:2,quote:'Uma prova falsa vale mais que uma verdade quando ninguém quer escutar.'},
  trollking:{name:'Rei Troll',kind:'troll',phases:2,quote:'Força é tudo que existe!'},
  vampire:{name:'Lorde Vampiro',kind:'vampire',phases:3,quote:'Você viu o mundo. Ainda acredita que pode mudá-lo?'},
  theron:{name:'Lorde Theron',kind:'theron',phases:3,quote:'O mundo precisa de ordem... e eu sou o único capaz de impô-la.'}
};

export const ITEM_LIBRARY = [
  {id:'potion',name:'Poção de Cura',type:'consumable',description:'Recupera 45 pontos de vida.',value:18},
  {id:'iron_sword',name:'Espada de Ferro',type:'weapon',damage:8,description:'Lâmina confiável entregue por Quíron.',value:0},
  {id:'royal_sword',name:'Espada Real',type:'weapon',damage:13,description:'Uma lâmina recuperada nas ruínas de Aroer.',value:140},
  {id:'heavy_blade',name:'Espada Pesada',type:'weapon',damage:18,description:'Lenta, mas capaz de romper guardas.',value:180},
  {id:'light_armor',name:'Armadura Leve',type:'armor',defense:3,description:'Favorece a mobilidade.',value:90},
  {id:'guardian_armor',name:'Armadura dos Guardiões',type:'armor',defense:8,description:'Proteção reforçada com inscrições antigas.',value:220},
  {id:'night_cloak',name:'Manto da Noite',type:'armor',defense:6,description:'Um manto de origem vampírica.',value:190},
  {id:'medusa_trophy',name:'Prova de Medusa',type:'quest',description:'Registro da vitória no Templo Esquecido.'},
  {id:'cerberus_chain',name:'Corrente de Cérbero',type:'quest',description:'Prova trazida das Ruínas Subterrâneas.'},
  {id:'minotaur_horns',name:'Chifres do Minotauro',type:'quest',description:'Prova trazida do Labirinto.'},
  {id:'artur_medal',name:'Medalha de Artur',type:'quest',description:'Uma lembrança do Capitão da Guarda Real.'},
  {id:'profane_shard',name:'Fragmento Profanado',type:'special',description:'Uma lasca instável da energia roxa e vermelha.'},
  {id:'ancient_seed',name:'Semente Antiga',type:'special',description:'Uma lembrança viva de Darach.'},
  {id:'vampire_essence',name:'Essência Vampírica',type:'special',description:'Energia sobrenatural que reage à corrupção.'}
];

export const SKILL_TREES = {
  swordsman:[
    {id:'quickcut',name:'Corte Rápido',cost:1,description:'Aumenta em 15% o dano de ataques leves.'},
    {id:'counter',name:'Contra-golpe',cost:2,description:'Um bloqueio preciso fortalece seu próximo ataque.'},
    {id:'edge',name:'Fio Experiente',cost:3,description:'Ataques fortes causam dano adicional.'}
  ],
  warrior:[
    {id:'fortitude',name:'Fortitude',cost:1,description:'Aumenta a vida máxima em 25.'},
    {id:'ironwall',name:'Muralha de Ferro',cost:2,description:'Reduz o dano recebido ao bloquear.'},
    {id:'resolve',name:'Determinação',cost:3,description:'Aumenta a recuperação de estamina.'}
  ],
  agile:[
    {id:'roll',name:'Passo Longo',cost:1,description:'A esquiva percorre maior distância.'},
    {id:'flow',name:'Movimento Fluido',cost:2,description:'Recupera estamina após uma esquiva bem executada.'},
    {id:'ambush',name:'Abertura',cost:3,description:'Ataques após esquiva causam dano adicional.'}
  ],
  shadow:[
    {id:'veil',name:'Véu Noturno',cost:1,description:'Uma habilidade sombria que aumenta o dano especial.'},
    {id:'drain',name:'Drenagem',cost:2,description:'Recupera vida ao usar o poder vampírico.'},
    {id:'ascendant',name:'Ascensão',cost:3,description:'Libera um impulso sombrio, elevando também a corrupção.'}
  ]
};

export const MUSIC_MOODS = {
  aroer:{wave:'triangle',notes:[110,164.8,220],pulse:1.1},
  heliaca:{wave:'sine',notes:[146.8,196,293.7],pulse:1.4},
  egypt:{wave:'triangle',notes:[98,146.8,196],pulse:.8},
  nordic:{wave:'sawtooth',notes:[73.4,110,146.8],pulse:.7},
  darach:{wave:'sine',notes:[130.8,174.6,261.6],pulse:1.6},
  creatures:{wave:'triangle',notes:[164.8,220,329.6],pulse:1.8},
  troll:{wave:'square',notes:[55,82.4,110],pulse:.6},
  vampiric:{wave:'sawtooth',notes:[65.4,98,130.8],pulse:.55},
  return:{wave:'sawtooth',notes:[46.2,69.3,92.5],pulse:.5}
};
