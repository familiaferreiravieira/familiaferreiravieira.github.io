/*
 * Dados da árvore genealógica da família Ferreira Vieira (lado paterno).
 *
 * Regras:
 *  - Só parentes de sangue. Cônjuges e namorados não entram como pessoas;
 *    ficam na nota "relacao" (p. ex. "Casado com Maria Silva", "Namora com João Costa").
 *  - id: único, sem espaços nem acentos.
 *  - nome: o nome completo, ou o nome por que a pessoa é conhecida enquanto não se souber o completo.
 *    Sem nome (null), o cartão mostra "Nome por apurar".
 *  - alcunha: aparece entre «» por baixo do nome.
 *  - pais: ids dos pais QUE ESTÃO NA ÁRVORE, primeiro o pai e depois a mãe.
 *    Num primo, por exemplo, só entra o tio de sangue.
 *  - Datas: "AAAA-MM-DD", "AAAA-MM", "AAAA", ou "--MM-DD" quando não se sabe o ano.
 *    Texto livre também serve (p. ex. "c. 1890").
 *    Em falecimento, "?" quer dizer que faleceu mas não se sabe quando.
 *  - naturalidade: freguesia e concelho, para os livros paroquiais.
 *  - foto: caminho para a foto em fotos/. Opcional.
 *  - Os irmãos aparecem por ordem de nascimento. Se faltar alguma data, ficam pela ordem deste ficheiro,
 *    por isso escrevê-los pela ordem em que nasceram.
 */

const RAIZ = "eduarda";

const PESSOAS = [
  /* ===== Eu e o meu pai ===== */
  {
    id: "eduarda",
    nome: "Eduarda Dantas Vieira",
    nascimento: "1998-05-03",
    naturalidade: "Fornelos",
    pais: ["fernando"],
  },
  // A Tia Sameiro vem antes do pai porque é a mais velha dos irmãos.
  {
    id: "maria-do-sameiro",
    nome: "Maria do Sameiro Oliveira Vieira da Silva",
    nascimento: "--08-28",
    relacao: "Casada com Luís Gonçalves da Silva",
    pais: ["joaquim-agostinho", "maria-teresa"],
  },
  {
    id: "fernando",
    nome: "Fernando Miguel Ferreira Vieira",
    nascimento: "1972-11-30",
    falecimento: "2022-02-23",
    naturalidade: "Ponte de Lima",
    relacao: "Casado com Maria de Fátima Cerqueira Dantas Vieira",
    pais: ["joaquim-agostinho", "maria-teresa"],
  },

  /* ===== Avós paternos ===== */
  {
    id: "joaquim-agostinho",
    nome: "Joaquim Agostinho Vieira",
    falecimento: "?",
    relacao: "Casado com Maria Teresa de Oliveira Ferreira",
    pais: ["joaquim-exposto", "rosa-vieira"],
  },
  {
    id: "maria-teresa",
    nome: "Maria Teresa de Oliveira Ferreira",
    nascimento: "--09-28",
    relacao: "Casada com Joaquim Agostinho Vieira",
    pais: ["jose-ferreira", "rosa-fernandes"],
  },

  /* ===== Irmãos do meu pai (filhos dos avós) e descendência =====
     A Tia Sameiro é a mais velha (está antes do pai, acima); a ordem dos outros está por confirmar. */
  {
    id: "ana-filipa",
    nome: "Ana Filipa Oliveira Vieira Gonçalves da Silva",
    nascimento: "--01-06",
    relacao: "Casada com João Cerqueira Gomes",
    pais: ["maria-do-sameiro"],
  },
  {
    id: "maria-joao-cerqueira",
    nome: "Maria João Cerqueira",
    nascimento: "2014-04-11",
    pais: ["ana-filipa"],
  },
  {
    id: "maria-rita-cerqueira",
    nome: "Maria Rita Cerqueira",
    nascimento: "2019-06-18",
    pais: ["ana-filipa"],
  },
  {
    id: "teresa-sofia",
    nome: "Teresa Sofia Oliveira Vieira Gonçalves da Silva",
    nascimento: "--10-05",
    relacao: "Casada com André Martinho",
    pais: ["maria-do-sameiro"],
  },
  {
    id: "teresa-martinho",
    nome: "Teresa Martinho",
    nascimento: "2020-03-30",
    pais: ["teresa-sofia"],
  },
  {
    id: "paula-soares",
    nome: "Paula Soares",
    relacao: "Casada com David Soares",
    pais: ["joaquim-agostinho", "maria-teresa"],
  },
  {
    id: "nuno-filipe-soares",
    nome: "Nuno Filipe Soares",
    nascimento: "--10-02",
    relacao: "Namora com Maria João",
    pais: ["paula-soares"],
  },
  {
    id: "rafaela-soares",
    nome: "Rafaela Soares",
    relacao: "Companheira de Jorge",
    pais: ["paula-soares"],
  },
  {
    id: "joao-maria",
    nome: "João Maria",
    nascimento: "22/08/2026 (a confirmar)",
    pais: ["rafaela-soares"],
  },
  {
    id: "manuel-vieira",
    nome: "Manuel Vieira",
    alcunha: "Néu",
    nascimento: "--01-06",
    relacao: "Casado com «Lala»",
    pais: ["joaquim-agostinho", "maria-teresa"],
  },
  {
    id: "tiago-vieira",
    nome: "Tiago Vieira",
    relacao: "Namora com Ana",
    pais: ["manuel-vieira"],
  },
  {
    id: "pedro-vieira",
    nome: "Pedro Vieira",
    falecimento: "?",
    relacao: "Casado com Palmira",
    pais: ["joaquim-agostinho", "maria-teresa"],
  },
  {
    id: "catarina-vieira",
    nome: "Catarina Vieira",
    relacao: "Namora (nome por apurar)",
    pais: ["pedro-vieira"],
  },
  {
    id: "pedro-filho-catarina",
    nome: "Pedro",
    pais: ["catarina-vieira"],
  },
  {
    id: "hugo-vieira",
    nome: "Hugo Vieira",
    pais: ["pedro-vieira"],
  },
  {
    id: "hugo-filha",
    nome: null, // filha do Hugo
    pais: ["hugo-vieira"],
  },
  {
    id: "bruno-vieira",
    nome: "Bruno Vieira",
    pais: ["pedro-vieira"],
  },

  /* ===== Lado do avô Joaquim: bisavós e trisavós ===== */
  {
    id: "joaquim-exposto",
    nome: "Joaquim Exposto",
    alcunha: "Zé",
    falecimento: "?",
    relacao: "Casado com Rosa Vieira",
    foto: "fotos/joaquim-exposto.jpg",
    pais: ["pai-joaquim-exposto", "ana-mineira"],
  },
  {
    id: "rosa-vieira",
    nome: "Rosa Vieira",
    nascimento: "1914",
    falecimento: "2015",
    relacao: "Casada com Joaquim Exposto",
    foto: "fotos/rosa-vieira.jpg",
    pais: ["joao-vieira", "mariana-vieira"],
  },
  {
    id: "pai-joaquim-exposto",
    nome: null, // pai do Joaquim Exposto (tinha uma fábrica de chocolates em Além da Ponte)
    falecimento: "?",
  },
  {
    id: "ana-mineira",
    nome: "Ana Mineira",
    falecimento: "?",
    foto: "fotos/ana-mineira.jpg",
  },
  {
    id: "julia",
    nome: "Júlia",
    alcunha: "Juju",
    foto: "fotos/julia.jpg",
    pais: ["ana-mineira"], // meia-irmã do Joaquim Exposto por parte da mãe; pai desconhecido
  },
  {
    id: "joao-vieira",
    nome: "João Vieira",
    falecimento: "?",
    naturalidade: "Além da Ponte",
  },
  {
    id: "mariana-vieira",
    nome: "Mariana Vieira",
    falecimento: "?",
    naturalidade: "Além da Ponte",
  },

  /* Irmãos da bisavó Rosa Vieira */
  { id: "esperanca", nome: "Esperança", pais: ["joao-vieira", "mariana-vieira"] },
  { id: "cinda", nome: "Cinda", pais: ["joao-vieira", "mariana-vieira"] },
  { id: "maria-jose", nome: "Maria José", pais: ["joao-vieira", "mariana-vieira"] },
  { id: "quinhas", nome: "Quinhas", pais: ["joao-vieira", "mariana-vieira"] },
  { id: "joao-irmao-rosa", nome: "João", pais: ["joao-vieira", "mariana-vieira"] },
  { id: "gaspar", nome: "Gaspar", pais: ["joao-vieira", "mariana-vieira"] },

  /* ===== Irmãos do avô Joaquim (filhos de Rosa Vieira e Joaquim Exposto), por ordem ===== */
  { id: "nanda", nome: "Nanda", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "mariana", nome: "Mariana", pais: ["joaquim-exposto", "rosa-vieira"] },
  // 3.º: o avô Joaquim Agostinho (acima)
  {
    id: "teresa",
    nome: "Teresa",
    relacao: "Casada com Viriato (a confirmar)",
    pais: ["joaquim-exposto", "rosa-vieira"],
  },
  { id: "sergio", nome: "Sérgio", falecimento: "?", pais: ["teresa"] },
  { id: "sergio-filha-1", nome: null, pais: ["sergio"] }, // filha do Sérgio
  { id: "sergio-filha-2", nome: null, pais: ["sergio"] }, // filha do Sérgio
  { id: "marta", nome: "Marta", pais: ["teresa"] },
  { id: "marta-filho-1", nome: null, pais: ["marta"] },   // filho(a) da Marta
  { id: "marta-filho-2", nome: null, pais: ["marta"] },   // filho(a) da Marta
  { id: "sameiro", nome: "Sameiro", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "maria", nome: "Maria", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "jorge-do-algarve", nome: "Jorge", alcunha: "do Algarve", pais: ["maria"] },
  { id: "claudia", nome: "Cláudia", pais: ["jorge-do-algarve"] },
  { id: "nando", nome: "Nando", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "cristina-filha-nando", nome: "Cristina", pais: ["nando"] },
  { id: "andre", nome: "André", pais: ["nando"] },
  { id: "ze", nome: "Zé", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "nuno-filho-ze", nome: "Nuno", pais: ["ze"] },
  { id: "nuno-filha-1", nome: null, pais: ["nuno-filho-ze"] }, // filha do Nuno
  { id: "nuno-filha-2", nome: null, pais: ["nuno-filho-ze"] }, // filha do Nuno
  { id: "rosa", nome: "Rosa", falecimento: "?", pais: ["joaquim-exposto", "rosa-vieira"] },
  { id: "pedro-filho-rosa", nome: "Pedro", pais: ["rosa"] },
  { id: "cristina-filha-rosa", nome: "Cristina", pais: ["rosa"] },
  {
    id: "angelina",
    nome: "Angelina",
    foto: "fotos/angelina.jpg",
    pais: ["joaquim-exposto", "rosa-vieira"],
  },
  { id: "angelina-filho-1", nome: null, pais: ["angelina"] },
  { id: "angelina-filho-2", nome: null, pais: ["angelina"] },
  { id: "angelina-filho-3", nome: null, pais: ["angelina"] },

  /* ===== Lado da avó Teresa: bisavós e trisavó ===== */
  {
    id: "jose-ferreira",
    nome: "José Ferreira",
    alcunha: "Queirós",
    falecimento: "?",
    relacao: "Casado com Rosa Fernandes de Oliveira",
    foto: "fotos/jose-ferreira-queiros.jpg",
    pais: ["rosa-da-isabel"],
  },
  {
    id: "rosa-fernandes",
    nome: "Rosa Fernandes de Oliveira",
    falecimento: "?",
    naturalidade: "Rebordões (Souto)",
    relacao: "Casada com José Ferreira",
  },
  {
    id: "rosa-da-isabel",
    nome: "Rosa da Isabel",
    falecimento: "?",
  },
  { id: "luis-ferreira", nome: "Luís Ferreira", pais: ["rosa-da-isabel"] },
  { id: "maria-bicocas", nome: "Maria", alcunha: "Bicocas", pais: ["luis-ferreira"] },

  /* Irmãs da avó Teresa */
  {
    id: "maria-das-dores",
    nome: "Maria das Dores Oliveira",
    falecimento: "?",
    relacao: "Casada com Tone †",
    pais: ["jose-ferreira", "rosa-fernandes"],
  },
  {
    id: "antonio-justino",
    nome: "António Justino Bastos",
    relacao: "Casado com Simone Marizela",
    pais: ["maria-das-dores"],
  },
  { id: "francisco", nome: "Francisco", nascimento: "2008-12-15", pais: ["antonio-justino"] },
  {
    id: "luis-bastos",
    nome: "Luís Bastos",
    nascimento: "--06-17",
    relacao: "Namora com Catarina Amorim",
    pais: ["maria-das-dores"],
  },
  {
    id: "fatima",
    nome: "Fátima",
    relacao: "Casada com Júlio †",
    pais: ["jose-ferreira", "rosa-fernandes"],
  },
  { id: "julio", nome: "Júlio", pais: ["fatima"] },
  { id: "matilde", nome: "Matilde", pais: ["julio"] },
];
