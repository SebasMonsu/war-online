// Dados do tabuleiro, usados tanto pelo servidor quanto pelo navegador.
export const CONTINENTS = {
  an: { name: 'América do Norte', bonus: 5, cor: '#96590a' },
  as: { name: 'América do Sul', bonus: 2, cor: '#23713a' },
  eu: { name: 'Europa', bonus: 5, cor: '#2757a8' },
  af: { name: 'África', bonus: 3, cor: '#7d4320' },
  asia: { name: 'Ásia', bonus: 7, cor: '#a12c24' },
  oc: { name: 'Oceania', bonus: 2, cor: '#6b3a96' },
  // regiões do mapa do Egito
  delta: { name: 'Baixo Egito', bonus: 5, cor: '#2b7038' },
  medio: { name: 'Médio Egito', bonus: 4, cor: '#866000' },
  alto: { name: 'Alto Egito', bonus: 4, cor: '#a13a22' },
  oeste: { name: 'Deserto Líbico', bonus: 7, cor: '#8c5220' },
  vermelho: { name: 'Mar Vermelho', bonus: 3, cor: '#8a2f5f' },
  sinai: { name: 'Sinai', bonus: 2, cor: '#1f5f8c' },
  // continentes do mapa do Mundo Antigo
  a_eu: { name: 'Europa', bonus: 5, cor: '#2757a8' },
  a_eg: { name: 'Egito', bonus: 4, cor: '#866000' },
  a_af: { name: 'África', bonus: 4, cor: '#7d4320' },
  a_op: { name: 'Oriente Próximo', bonus: 4, cor: '#a12c24' },
  a_ac: { name: 'Ásia Central', bonus: 4, cor: '#6b3a96' },
  a_eo: { name: 'Extremo Oriente', bonus: 6, cor: '#23713a' },
};

const T = {
  an: { alasca: 'Alasca', mackenzie: 'Mackenzie', groenlandia: 'Groenlândia', vancouver: 'Vancouver', ottawa: 'Ottawa', labrador: 'Labrador', california: 'Califórnia', nova_york: 'Nova York', mexico: 'México' },
  as: { venezuela: 'Venezuela', peru: 'Peru', brasil: 'Brasil', argentina: 'Argentina' },
  eu: { islandia: 'Islândia', inglaterra: 'Inglaterra', suecia: 'Suécia', alemanha: 'Alemanha', franca: 'França', polonia: 'Polônia', moscou: 'Moscou' },
  af: { argelia: 'Argélia', egito: 'Egito', sudao: 'Sudão', congo: 'Congo', africa_sul: 'África do Sul', madagascar: 'Madagascar' },
  asia: { oriente_medio: 'Oriente Médio', aral: 'Aral', omsk: 'Omsk', dudinka: 'Dudinka', siberia: 'Sibéria', tchita: 'Tchita', vladivostok: 'Vladivostok', mongolia: 'Mongólia', china: 'China', india: 'Índia', japao: 'Japão', vietna: 'Vietnã' },
  oc: { sumatra: 'Sumatra', borneo: 'Borneo', nova_guine: 'Nova Guiné', australia: 'Austrália' },
// nomes da época dos faraós; os ids são do lugar de hoje
  delta: { alexandria: 'Racótis', damanhur: 'Náucratis', roseta: 'Buto', tanta: 'Sais', mansura: 'Mendes', damieta: 'Sebenitos', zagazig: 'Bubástis', porto_said: 'Tânis' },
  medio: { gize: 'Gizé', cairo: 'Mênfis', faium: 'Crocodilópolis', beni_suef: 'Heracleópolis', minia: 'Hermópolis', assiut: 'Licópolis' },
  alto: { sohag: 'Abidos', qena: 'Dendera', luxor: 'Tebas', edfu: 'Edfu', assua: 'Elefantina', abu_simbel: 'Abu Simbel' },
  oeste: { marsa_matruh: 'Paretônio', el_alamein: 'Tjehenu', siwa: 'Oráculo de Amon', qattara: 'Tjemehu', bahariya: 'Oásis do Norte', grande_areal: 'Mar de Areia', farafra: 'Oásis da Vaca', dakhla: 'Mut', kharga: 'Hibis', gilf_kebir: 'Yam', toshka: 'Núbia' },
  vermelho: { ain_sokhna: 'Porto de Quéops', ras_gharib: 'Deserto Oriental', hurghada: 'Monte Pórfiro', quseir: 'Hamamat', marsa_alam: 'Minas de Ouro', berenice: 'Berenice' },
  sinai: { el_arish: 'Caminho de Hórus', suez: 'Pitom', nekhel: 'Terra dos Shasu', santa_catarina: 'Minas de Turquesa', sharm: 'Monte Sinai' },
  // o mundo no tempo das pirâmides, por volta de 2550 a.C.
  a_eu: { albion: 'Albion', escandinavia: 'Escandinávia', galia: 'Gália', iberia: 'Ibéria', germania: 'Germânia', italia: 'Itália', egeu: 'Egeu', estepes: 'Estepes' },
  a_eg: { libia: 'Líbia', siwa_a: 'Siwa', menfis: 'Mênfis', tebas: 'Tebas', nubia: 'Núbia', sinai: 'Sinai' },
  a_af: { atlas: 'Atlas', saara: 'Saara', sahel: 'Sahel', congo_a: 'Congo', punt: 'Punt', grandes_lagos: 'Grandes Lagos', kalahari: 'Kalahari' },
  a_op: { anatolia: 'Anatólia', canaa: 'Canaã', sumeria: 'Suméria', arabia: 'Arábia', magan: 'Magan', elam: 'Elam' },
  a_ac: { harappa: 'Harappa', deca: 'Decã', ganges: 'Ganges', bactria: 'Báctria', altai: 'Altai', urais: 'Urais' },
  a_eo: { rio_amarelo: 'Rio Amarelo', yangtze: 'Rio Yangtzé', mongolia_a: 'Mongólia', siberia_a: 'Sibéria', jomon: 'Jomon', manchuria: 'Manchúria', mekong: 'Mekong', insulindia: 'Insulíndia', australia_a: 'Austrália' },
};

export const TERR = {};
for (const c in T) for (const id in T[c]) TERR[id] = { id, name: T[c][id], cont: c };

// As Malvinas não têm exército nem podem ser atacadas: pertencem a quem tem a Argentina.
export const MALVINAS = { id: 'malvinas', name: 'Islas Malvinas', ownerOf: 'argentina' };

const LINKS_MUNDO = `alasca-mackenzie alasca-vancouver alasca-vladivostok mackenzie-vancouver mackenzie-ottawa
mackenzie-groenlandia vancouver-ottawa vancouver-california ottawa-labrador ottawa-nova_york ottawa-california
california-nova_york california-mexico nova_york-mexico nova_york-labrador labrador-groenlandia groenlandia-islandia
mexico-venezuela venezuela-brasil venezuela-peru peru-brasil peru-argentina brasil-argentina brasil-argelia
islandia-inglaterra inglaterra-suecia inglaterra-alemanha inglaterra-franca suecia-moscou suecia-alemanha
alemanha-franca alemanha-polonia franca-polonia polonia-moscou polonia-oriente_medio polonia-egito franca-argelia franca-egito
moscou-oriente_medio moscou-aral moscou-omsk argelia-egito argelia-sudao argelia-congo egito-sudao egito-oriente_medio
sudao-congo sudao-africa_sul sudao-madagascar congo-africa_sul africa_sul-madagascar
oriente_medio-aral oriente_medio-india aral-omsk aral-china aral-india omsk-dudinka omsk-mongolia omsk-china
dudinka-siberia dudinka-tchita dudinka-mongolia siberia-tchita siberia-vladivostok tchita-vladivostok tchita-mongolia tchita-china
mongolia-china vladivostok-china vladivostok-japao china-japao china-vietna china-india india-vietna
india-sumatra vietna-borneo sumatra-australia borneo-australia borneo-nova_guine nova_guine-australia`
  .split(/\s+/).map((s) => s.split('-'));

const LINKS_EGITO = `abu_simbel-assua abu_simbel-kharga abu_simbel-luxor abu_simbel-sohag ain_sokhna-beni_suef ain_sokhna-cairo ain_sokhna-ras_gharib
ain_sokhna-suez ain_sokhna-zagazig alexandria-damanhur alexandria-el_alamein assiut-beni_suef assiut-kharga assiut-minia assiut-sohag
assua-berenice assua-edfu assua-luxor assua-marsa_alam bahariya-dakhla bahariya-el_alamein bahariya-faium bahariya-farafra bahariya-qattara
beni_suef-cairo beni_suef-gize beni_suef-minia berenice-marsa_alam cairo-gize cairo-tanta cairo-zagazig dakhla-farafra dakhla-gilf_kebir dakhla-kharga
dakhla-toshka damanhur-faium damanhur-gize damanhur-roseta damanhur-tanta damieta-mansura damieta-porto_said damieta-zagazig edfu-luxor
edfu-marsa_alam edfu-qena edfu-quseir el_alamein-faium el_alamein-marsa_matruh el_alamein-qattara el_arish-nekhel el_arish-suez faium-gize
faium-minia farafra-gilf_kebir farafra-grande_areal farafra-qattara gilf_kebir-grande_areal gize-minia gize-tanta grande_areal-qattara
grande_areal-siwa hurghada-qena hurghada-quseir hurghada-ras_gharib hurghada-sharm kharga-minia kharga-sohag kharga-toshka luxor-qena luxor-sohag
mansura-roseta mansura-tanta mansura-zagazig marsa_alam-quseir marsa_matruh-qattara marsa_matruh-siwa nekhel-santa_catarina nekhel-sharm
nekhel-suez porto_said-suez porto_said-zagazig qattara-siwa qena-ras_gharib ras_gharib-sohag ras_gharib-suez roseta-tanta
santa_catarina-sharm santa_catarina-suez`
  .split(/\s+/).map((s) => s.split('-'));

const LINKS_ANTIGO = `albion-escandinavia albion-galia altai-bactria altai-ganges altai-mongolia_a altai-rio_amarelo altai-siberia_a altai-urais anatolia-canaa
anatolia-egeu anatolia-estepes anatolia-sumeria arabia-magan arabia-nubia arabia-punt arabia-sinai arabia-sumeria atlas-iberia atlas-italia
atlas-libia atlas-saara australia_a-insulindia bactria-elam bactria-estepes bactria-harappa bactria-urais canaa-sinai canaa-sumeria congo_a-kalahari
congo_a-nubia congo_a-sahel deca-ganges deca-harappa deca-insulindia egeu-estepes egeu-germania egeu-italia egeu-menfis elam-harappa elam-magan
elam-sumeria escandinavia-estepes escandinavia-germania estepes-urais galia-germania galia-iberia galia-italia ganges-harappa ganges-mekong
ganges-rio_amarelo ganges-yangtze germania-italia grandes_lagos-kalahari grandes_lagos-nubia grandes_lagos-punt harappa-magan insulindia-mekong
italia-libia jomon-manchuria jomon-rio_amarelo libia-saara libia-siwa_a magan-punt manchuria-mongolia_a manchuria-rio_amarelo manchuria-siberia_a
mekong-yangtze menfis-sinai menfis-siwa_a menfis-tebas mongolia_a-rio_amarelo mongolia_a-siberia_a nubia-punt nubia-siwa_a nubia-tebas
rio_amarelo-yangtze saara-sahel saara-siwa_a sahel-siwa_a sinai-sumeria sinai-tebas siwa_a-tebas`
  .split(/\s+/).map((s) => s.split('-'));

const doMapa = (conts) => conts.flatMap((c) => Object.keys(T[c]));
/** Mapas do jogo. Os nomes de territórios e continentes não se repetem entre eles. `objs`: pares de continentes dos objetivos (1 = e mais um à escolha), só os das cartas do jogo de verdade; o Egito não tem continentes, então usa as cartas de territórios e de destruir um exército. */
export const MAPAS = {
  mundo: { id: 'mundo', name: 'Mundo', conts: ['an', 'as', 'eu', 'af', 'asia', 'oc'], links: LINKS_MUNDO, objs: [['eu', 'oc', 1], ['asia', 'as'], ['eu', 'as', 1], ['asia', 'af'], ['an', 'af'], ['an', 'oc']], arq: ['/assets/map.json', '/assets/world.jpg', '/assets/edge.jpg'], foto: '/assets/mini-mundo.jpg' },
  egito: { id: 'egito', name: 'Egito Antigo', regiao: true, antigo: true, conts: ['delta', 'medio', 'alto', 'oeste', 'vermelho', 'sinai'], links: LINKS_EGITO, objs: [], arq: ['/assets/egito.json', '/assets/egito.jpg', '/assets/egito-borda.jpg'], foto: '/assets/mini-egito.jpg' },
  antigo: { id: 'antigo', name: 'Mundo Antigo', antigo: true, conts: ['a_eu', 'a_eg', 'a_af', 'a_op', 'a_ac', 'a_eo'], links: LINKS_ANTIGO, objs: [], arq: ['/assets/antigo.json', '/assets/antigo.jpg', '/assets/antigo-borda.jpg'], foto: '/assets/mini-antigo.jpg' },
};
for (const m of Object.values(MAPAS)) m.ids = doMapa(m.conts);
/** Territórios e ligações do mapa-múndi. */
export const IDS = MAPAS.mundo.ids, LINKS = LINKS_MUNDO;

export const NEIGH = Object.fromEntries(Object.keys(TERR).map((i) => [i, []]));
for (const [a, b] of [...LINKS_MUNDO, ...LINKS_EGITO, ...LINKS_ANTIGO]) { NEIGH[a].push(b); NEIGH[b].push(a); }

export const contTerrs = (c) => Object.keys(T[c]);

export const COLORS = {
  vermelho: { name: 'Vermelho', hex: '#d8342a' },
  azul: { name: 'Azul', hex: '#2a68e0' },
  verde: { name: 'Verde', hex: '#2f9e46' },
  amarelo: { name: 'Amarelo', hex: '#f2c21a' },
  preto: { name: 'Preto', hex: '#2c2c33' },
  branco: { name: 'Branco', hex: '#eceae2' },
  roxo: { name: 'Roxo', hex: '#8a43d1' },
  laranja: { name: 'Laranja', hex: '#f2791c' },
  rosa: { name: 'Rosa', hex: '#f27bb8' },
  ciano: { name: 'Ciano', hex: '#25b8c4' },
};
export const MAX_PLAYERS = Object.keys(COLORS).length;

export const SHAPES = ['quadrado', 'triangulo', 'circulo'];
export const cardShape = (id) => (id.startsWith('coringa') ? 'coringa' : SHAPES[Object.values(MAPAS).find((m) => m.ids.includes(id))?.ids.indexOf(id) % 3]);

/** Ritmo do combate em ms: aproximação, cada rodada de dados e pausa para ler o resultado. */
export const PACE = { run: 1700, end: 2300, round: (n) => Math.max(1000, 2700 - (n - 1) * 260), fast: .5 };
/** Duração da animação de um combate; o servidor usa para dar tempo ao cronômetro e aos robôs. */
export const battleMs = (n, fast) => Math.round((PACE.run + PACE.round(n) * n + PACE.end) * (fast ? PACE.fast : 1));
/** Duração da marcha: quem vai para longe viaja de barco. */
export const marchMs = (e) => (e.longe ? 3900 : 1050);
/** Pausa dos avisos grandes na tela. */
export const NOTICE = { turn: 2200, big: 2600, mission: 20000 };
