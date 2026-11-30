// Todo o conteúdo do site fica aqui. Itens com `provisorio: true` são textos de
// rascunho que o salão ainda precisa confirmar; abra o site com ?revisao no
// endereço para ver uma etiqueta em cada um.

const BASE = import.meta.env.BASE_URL;
export const img = (nome: string) => `${BASE}img/${nome}`;

export const WHATSAPP = '5515988245917';
export const waLink = (servicos: string[] = []) => {
  const msg = servicos.length
    ? `Olá! Quero agendar no Don La Vie: ${listar(servicos)}.`
    : 'Olá! Quero agendar um horário no Don La Vie.';
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
};
export const listar = (nomes: string[]) =>
  nomes.length < 2 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;

// Cada área do salão vira uma linha que a visitante pode marcar para o WhatsApp.
// `itens` detalha o que entra em cada área.
export const servicos = [
  { nome: 'Cabelo e Cor', texto: 'Corte feminino, coloração, mechas, luzes e tratamentos capilares.', itens: ['Corte', 'Coloração', 'Mechas e luzes', 'Tratamentos'] },
  { nome: 'Visagismo', texto: 'Corte e cor pensados a partir do seu rosto, com direção de Don Alexandre.', itens: ['Consultoria', 'Corte', 'Cor'] },
  { nome: 'Barbearia', texto: 'Corte masculino, barba e acabamento, no mesmo salão.', itens: ['Corte masculino', 'Barba', 'Acabamento'] },
  { nome: 'Unhas', texto: 'Manicure e pedicure com as manicures da casa.', itens: ['Manicure', 'Pedicure'] },
  { nome: 'Sobrancelhas e Estética', texto: 'Design de sobrancelhas e micropigmentação.', itens: ['Sobrancelhas', 'Micropigmentação'] },
  { nome: 'Mega Hair', texto: 'Mega hair de fita adesiva, da avaliação à manutenção.', itens: ['Fita adesiva', 'Manutenção'] },
  { nome: 'Perucas', texto: 'Perucas sob medida.', itens: ['Sob medida'] },
];

// O salão trabalha só com mega hair de fita adesiva (confirmado pelo cliente em 30/11/2026).
export const megaHair = {
  foto: 'metodo-1.webp',
  texto: 'Mega hair é o alongamento que soma comprimento e volume ao seu cabelo. No Don La Vie ele é aplicado com fita adesiva: faixas finas de cabelo presas rente à raiz, que ficam planas, leves e escondidas entre os fios.',
  // PROVISÓRIO: descrição geral da técnica; o salão deve revisar.
  pontos: [
    { titulo: 'Avaliação', texto: 'Escolhemos juntos a cor, o comprimento e a quantidade de cabelo.' },
    { titulo: 'Aplicação', texto: 'As faixas de fita são colocadas rente à raiz, sem calor e sem costura.' },
    { titulo: 'Manutenção', texto: 'Conforme o seu cabelo cresce, as fitas são reposicionadas aqui no salão.' },
  ],
  provisorio: true,
};

export const trabalhos = [
  { foto: 'trabalho-1.webp', rotulo: 'Cor e corte', alt: 'Antes e depois: cabelo castanho com mechas, de frente' },
  { foto: 'trabalho-2.webp', rotulo: 'Mega hair loiro', alt: 'Antes e depois: mega hair loiro platinado em ondas, de costas' },
  { foto: 'trabalho-3.webp', rotulo: 'Mechas acobreadas', alt: 'Antes e depois: cabelo escuro liso que ganhou mechas acobreadas e ondas' },
  { foto: 'trabalho-4.webp', rotulo: 'Volume e ondas', alt: 'Antes e depois: cabelo castanho com mais volume e ondas, diante da parede verde do salão' },
  { foto: 'trabalho-5.webp', rotulo: 'Loiro iluminado', alt: 'Antes e depois: loiro iluminado com mega hair em ondas' },
  { foto: 'trabalho-6.webp', rotulo: 'Do curto ao longo', alt: 'Antes e depois: cabelo curto que ficou longo e preto com mega hair' },
  { foto: 'trabalho-7.webp', rotulo: 'Comprimento', alt: 'Antes e depois: cabelo castanho com mais comprimento' },
  { foto: 'trabalho-8.webp', rotulo: 'Liso longo', alt: 'Antes e depois: cabelo preto liso e longo com mega hair' },
];

export const don = {
  // PROVISÓRIO: frase e biografia montadas a partir das legendas do Instagram dele.
  frase: 'Todo cabelo começa pelo seu rosto.',
  bio: 'Don Alexandre é dono do Don La Vie e o cabeleireiro principal da casa. Ele conduz cada atendimento pelo visagismo: olha o formato do rosto, o tom de pele e a sua rotina antes de decidir corte e cor.',
  fatos: [
    { valor: '27 anos', texto: 'trabalhando com cor' },
    { valor: 'Visagista', texto: 'formado no método Claude Juillard' },
    { valor: 'Educador', texto: 'leva cursos de cor e corte a outros profissionais' },
  ],
  provisorio: true,
};

export const diferenciais = [
  { titulo: 'Tudo num lugar só', texto: 'Cabelo, unhas e sobrancelhas na mesma visita, sem precisar de outro endereço.' },
  { titulo: 'Dentro do Sorocaba Shopping', texto: 'Fácil de chegar, com estacionamento e conforto.' },
  { titulo: 'Aberto até as 22h', texto: 'De segunda a sábado, das 10h às 22h. Dá para vir depois do trabalho.' },
];

// Números do perfil do salão no Google Maps e do Instagram, conferidos em 30/11/2026.
export const numeros = [
  { valor: 4.6, casas: 1, texto: 'nota no Google' },
  { valor: 192, texto: 'avaliações de clientes no Google' },
  { valor: 27, sufixo: ' anos', texto: 'de Don Alexandre trabalhando com cor' },
  { valor: 12, sufixo: 'h', texto: 'aberto por dia, seis dias por semana' },
];

// Avaliações públicas do salão no Google Maps (trechos curtos), conferidas em 30/11/2026.
// PROVISÓRIO: o salão deve aprovar os trechos antes de publicar.
export const google = {
  nota: 4.6,
  total: 192,
  link: 'https://www.google.com/maps/search/Don+La+Vie+Sorocaba+Shopping',
  avaliacoes: [
    { nome: 'Ana P.', texto: 'Muitas opções de cuidados para homens e mulheres: corte de cabelo, coloração, manicure.' },
    { nome: 'Michele C.', texto: 'Atendimento impecável. Manicures (todas) são ótimas. Preço justo.' },
    { nome: 'Maria Priscilla S.', texto: 'Há 15 anos que Mariane cuida de meus cabelos!' },
    { nome: 'Jaqueline H.', texto: 'Recepcionistas simpáticas. Pontualidade. Atendimento perfeito.' },
    { nome: 'Ariane B.', texto: 'Faço minhas mechas e a manutenção do meu mega hair.' },
    { nome: 'Vivika', texto: 'Cliente desde a inauguração. Todos os profissionais são excelentes.' },
  ],
  provisorio: true,
};

// PROVISÓRIO: respostas genéricas. O salão deve confirmar cada uma.
export const duvidas = [
  { p: 'Quanto custa?', r: 'O valor depende do serviço e do seu cabelo. Mande uma mensagem pelo WhatsApp com o que você quer fazer e passamos o orçamento.', provisorio: true },
  { p: 'Preciso de avaliação antes de mudar o cabelo?', r: 'Para corte, cor e mega hair, começamos com uma conversa de visagismo, para escolher o que combina com o seu rosto e a sua rotina.', provisorio: true },
  { p: 'Como é feito o mega hair?', r: 'Com fita adesiva: faixas finas de cabelo presas rente à raiz, sem calor. A avaliação, a aplicação e a manutenção são feitas aqui no salão.' },
  { p: 'Vocês atendem homens?', r: 'Sim. A barbearia do salão faz corte masculino, barba e acabamento.' },
  { p: 'Como eu agendo?', r: 'Pelo WhatsApp (15) 98824-5917. Você pode marcar os serviços nesta página e a mensagem já sai preenchida.' },
];

export const contato = {
  // Número 1700 confirmado pelo cliente em 18/11/2026 (a bio do Instagram mostra 1766, que está errado).
  endereco: 'Av. Dr. Afonso Vergueiro, 1700',
  complemento: 'Sorocaba Shopping · Centro, Sorocaba/SP',
  horario: 'Segunda a sábado, 10h às 22h',
  fechado: 'Domingo fechado',
  telefones: [
    { numero: '(15) 98824-5917', href: 'tel:+5515988245917', tipo: 'WhatsApp' },
    { numero: '(15) 3211-5732', href: 'tel:+551532115732', tipo: 'Fixo' },
  ],
  mapa: 'https://www.google.com/maps?q=Av.+Dr.+Afonso+Vergueiro,+1700+-+Sorocaba+Shopping,+Sorocaba+-+SP&output=embed',
  instagram: [
    { nome: '@donlavie_', href: 'https://www.instagram.com/donlavie_' },
    { nome: '@don.megahairsorocaba', href: 'https://www.instagram.com/don.megahairsorocaba' },
    { nome: '@donalexandre.visagismo', href: 'https://www.instagram.com/donalexandre.visagismo' },
  ],
};
