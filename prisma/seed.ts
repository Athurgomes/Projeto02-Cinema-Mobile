import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Gera uma data/hora futura (a partir de hoje) para as sessões.
function futureDate(daysAhead: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  console.log('🌱 Iniciando seed do banco...');

  // 0) Reset limpo do catálogo e das compras (na ordem segura de FKs).
  //    Os USUÁRIOS são preservados. Isso torna o seed idempotente: pode rodar
  //    quantas vezes quiser e sempre fica num estado conhecido e demonstrável.
  await prisma.ingresso.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.sessao.deleteMany();
  await prisma.filme.deleteMany();
  await prisma.lancheCombo.deleteMany();
  await prisma.sala.deleteMany();
  await prisma.genero.deleteMany();
  console.log('🧹 Catálogo e compras antigas removidos (usuários preservados).');

  // 1) Gêneros (upsert por nome único — seguro para re-executar)
  const generosNomes = ['Ação', 'Comédia', 'Drama', 'Ficção Científica', 'Terror', 'Animação'];
  const generos: Record<string, number> = {};
  for (const nome of generosNomes) {
    const g = await prisma.genero.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
    generos[nome] = g.id;
  }
  console.log(`✔ Gêneros: ${Object.keys(generos).length}`);

  // 2) Salas (upsert por número único)
  const salasInput = [
    { numero: 'Sala 1', capacidade: 30 },
    { numero: 'Sala 2', capacidade: 20 },
    { numero: 'Sala 3 IMAX', capacidade: 50 },
  ];
  const salas: number[] = [];
  for (const s of salasInput) {
    const sala = await prisma.sala.upsert({
      where: { numero: s.numero },
      update: { capacidade: s.capacidade },
      create: s,
    });
    salas.push(sala.id);
  }
  console.log(`✔ Salas: ${salas.length}`);

  // 3) Lanches/Combos (só cria se estiver vazio)
  if ((await prisma.lancheCombo.count()) === 0) {
    await prisma.lancheCombo.createMany({
      data: [
        { nome: 'Pipoca Pequena', descricao: 'Pipoca salgada (P)', preco: 12.0 },
        { nome: 'Pipoca Grande', descricao: 'Pipoca salgada (G)', preco: 22.0 },
        { nome: 'Refrigerante 500ml', descricao: 'Coca, Guaraná ou Fanta', preco: 10.0 },
        { nome: 'Combo Casal', descricao: 'Pipoca G + 2 refrigerantes', preco: 39.9 },
        { nome: 'Chocolate', descricao: 'Barra de chocolate', preco: 8.5 },
        { nome: 'Água Mineral', descricao: 'Garrafa 500ml', preco: 6.0 },
      ],
    });
  }
  console.log(`✔ Lanches/Combos: ${await prisma.lancheCombo.count()}`);

  // 4) Filmes (só cria se estiver vazio)
  if ((await prisma.filme.count()) === 0) {
    await prisma.filme.createMany({
      data: [
        { titulo: 'A Origem dos Sonhos', generoId: generos['Ficção Científica'], duracao: 148, classificacaoEtaria: '14' },
        { titulo: 'Risadas em Família', generoId: generos['Comédia'], duracao: 102, classificacaoEtaria: 'Livre' },
        { titulo: 'O Último Herói', generoId: generos['Ação'], duracao: 130, classificacaoEtaria: '12' },
        { titulo: 'Lágrimas de Outono', generoId: generos['Drama'], duracao: 118, classificacaoEtaria: '14' },
        { titulo: 'A Casa Sombria', generoId: generos['Terror'], duracao: 95, classificacaoEtaria: '16' },
        { titulo: 'Aventura Animada', generoId: generos['Animação'], duracao: 88, classificacaoEtaria: 'Livre' },
      ],
    });
  }
  const filmes = await prisma.filme.findMany({ orderBy: { id: 'asc' } });
  console.log(`✔ Filmes: ${filmes.length}`);

  // 5) Sessões (só cria se estiver vazio) — datas futuras, valores variados
  if ((await prisma.sessao.count()) === 0) {
    const sessoesData = [
      { filmeId: filmes[0].id, salaId: salas[0], dataHorario: futureDate(1, 19, 0), valorIngresso: 30.0 },
      { filmeId: filmes[0].id, salaId: salas[2], dataHorario: futureDate(1, 21, 30), valorIngresso: 45.0 },
      { filmeId: filmes[1].id, salaId: salas[1], dataHorario: futureDate(1, 18, 0), valorIngresso: 25.0 },
      { filmeId: filmes[2].id, salaId: salas[0], dataHorario: futureDate(2, 20, 0), valorIngresso: 32.0 },
      { filmeId: filmes[3].id, salaId: salas[1], dataHorario: futureDate(2, 16, 30), valorIngresso: 22.0 },
      { filmeId: filmes[4].id, salaId: salas[2], dataHorario: futureDate(3, 22, 0), valorIngresso: 35.0 },
      { filmeId: filmes[5].id, salaId: salas[0], dataHorario: futureDate(3, 15, 0), valorIngresso: 20.0 },
      { filmeId: filmes[2].id, salaId: salas[2], dataHorario: futureDate(4, 21, 0), valorIngresso: 48.0 },
    ];
    await prisma.sessao.createMany({ data: sessoesData });
  }
  console.log(`✔ Sessões: ${await prisma.sessao.count()}`);

  // 6) Usuário demo (upsert por e-mail) — senha: 123456
  const senhaHash = await bcrypt.hash('123456', 10);
  await prisma.user.upsert({
    where: { email: 'demo@cinema.com' },
    update: {},
    create: { email: 'demo@cinema.com', name: 'Usuário Demo', password: senhaHash },
  });
  console.log('✔ Usuário demo: demo@cinema.com / 123456');

  console.log('✅ Seed concluído!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
