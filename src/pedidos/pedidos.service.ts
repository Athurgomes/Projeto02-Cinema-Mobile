import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { PrismaService } from '../prisma/prisma.service';

// Includes reutilizados para montar o comprovante completo do pedido.
const RECEIPT_INCLUDE = {
  ingressos: { include: { sessao: { include: { filme: true, sala: true } } } },
  lanches: true,
} as const;

// Calcula o valor de um ingresso a partir do valor base da sessão e do tipo.
function calcularValorIngresso(tipo: string, valorBase: number): number {
  const t = (tipo || '').toLowerCase();
  if (t.includes('meia')) return Math.round(valorBase * 0.5 * 100) / 100;
  if (t.includes('vip')) return Math.round(valorBase * 1.5 * 100) / 100;
  return valorBase; // Inteira (padrão)
}

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  // Compra completa em uma única operação atômica: valida sessão/assentos,
  // cria os ingressos com assento, vincula lanches, registra o pagamento e o
  // usuário dono, e devolve o comprovante completo.
  async checkout(checkoutDto: CheckoutDto, userId: number) {
    const { sessaoId, assentos, lanchesIds = [], formaPagamento } = checkoutDto;

    // 1) Sessão precisa existir (e queremos a capacidade da sala)
    const sessao = await this.prisma.sessao.findUnique({
      where: { id: sessaoId },
      include: { sala: true, filme: true },
    });
    if (!sessao) throw new NotFoundException('Sessão não encontrada.');

    // 2) Não pode haver assentos repetidos no próprio pedido
    const numerosAssentos = assentos.map((a) => a.assento.trim().toUpperCase());
    const duplicadosNoPedido = numerosAssentos.filter((a, i) => numerosAssentos.indexOf(a) !== i);
    if (duplicadosNoPedido.length > 0) {
      throw new BadRequestException(`Assento(s) repetido(s) no pedido: ${[...new Set(duplicadosNoPedido)].join(', ')}.`);
    }

    // 3) Assentos não podem já estar vendidos para esta sessão
    const ocupados = await this.prisma.ingresso.findMany({
      where: { sessaoId, assento: { in: numerosAssentos } },
      select: { assento: true },
    });
    if (ocupados.length > 0) {
      const lista = ocupados.map((o) => o.assento).join(', ');
      throw new BadRequestException(`Assento(s) já ocupado(s): ${lista}. Escolha outro(s).`);
    }

    // 4) Controle de capacidade da sala
    const vendidos = await this.prisma.ingresso.count({ where: { sessaoId } });
    if (vendidos + assentos.length > sessao.sala.capacidade) {
      throw new BadRequestException(
        `Lotação esgotada! Restam apenas ${sessao.sala.capacidade - vendidos} assento(s).`,
      );
    }

    // 5) Validar lanches informados e calcular valores
    let valorTotal = 0;
    const ingressosData = assentos.map((a, i) => {
      const valorPago = calcularValorIngresso(a.tipo, sessao.valorIngresso);
      valorTotal += valorPago;
      return {
        sessaoId,
        tipo: a.tipo,
        assento: numerosAssentos[i],
        valorPago,
      };
    });

    if (lanchesIds.length > 0) {
      const lanches = await this.prisma.lancheCombo.findMany({
        where: { id: { in: lanchesIds } },
      });
      if (lanches.length !== lanchesIds.length) {
        throw new BadRequestException('Um ou mais lanches/combos não foram encontrados.');
      }
      lanches.forEach((l) => (valorTotal += l.preco));
    }

    valorTotal = Math.round(valorTotal * 100) / 100;

    // 6) Cria pedido + ingressos + vínculo de lanches de forma atômica
    return this.prisma.pedido.create({
      data: {
        valorTotal,
        formaPagamento,
        status: 'PAGO',
        userId,
        ingressos: { create: ingressosData },
        lanches: { connect: lanchesIds.map((id) => ({ id })) },
      },
      include: RECEIPT_INCLUDE,
    });
  }

  // Lista os pedidos (comprovantes) do usuário autenticado — usado no app para
  // sincronizar os ingressos com o armazenamento local.
  meusPedidos(userId: number) {
    return this.prisma.pedido.findMany({
      where: { userId },
      include: RECEIPT_INCLUDE,
      orderBy: { dataHora: 'desc' },
    });
  }

  async create(createPedidoDto: CreatePedidoDto) {
    const ingressosIds = createPedidoDto.ingressosIds || [];
    const lanchesIds = createPedidoDto.lanchesIds || [];

    if (ingressosIds.length === 0 && lanchesIds.length === 0) {
      throw new BadRequestException('O pedido precisa ter pelo menos um ingresso ou lanche.');
    }

    let valorTotalCalculado = 0;
    
    const ingressosParaConectar: { id: number }[] = [];
    const lanchesParaConectar: { id: number }[] = [];

    //calcula total de ingressos
    if (ingressosIds.length > 0) {
      const ingressos = await this.prisma.ingresso.findMany({
        where: { id: { in: ingressosIds } },
      });
      
      ingressos.forEach(ing => valorTotalCalculado += ing.valorPago);
      ingressosParaConectar.push(...ingressosIds.map(id => ({ id })));
    }

    //calcula o total dos lanches
    if (lanchesIds.length > 0) {
      const lanches = await this.prisma.lancheCombo.findMany({
        where: { id: { in: lanchesIds } },
      });
      
      lanches.forEach(lanche => valorTotalCalculado += lanche.preco);
      lanchesParaConectar.push(...lanchesIds.map(id => ({ id })));
    }

    return this.prisma.pedido.create({
      data: {
        valorTotal: valorTotalCalculado,
        ingressos: { connect: ingressosParaConectar },
        lanches: { connect: lanchesParaConectar },
      },
      include: { ingressos: true, lanches: true }, 
    });
  }

  findAll() {
    return this.prisma.pedido.findMany({
      include: { ingressos: true, lanches: true },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: { 
        ingressos: { include: { sessao: { include: { filme: true } } } }, 
        lanches: true 
      },
    });

    if (!pedido) throw new NotFoundException(`Pedido com ID ${id} não encontrado.`);
    return pedido;
  }

  update(id: number, updatePedidoDto: UpdatePedidoDto) {
    throw new BadRequestException('Não é permitido alterar um pedido fechado. Por favor, cancele e crie um novo.');
  }

  remove(id: number) {
    return this.prisma.pedido.delete({
      where: { id },
    });
  }
}