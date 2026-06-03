import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { PedidosService } from './pedidos.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import type { AuthUser } from '../auth/get-user.decorator';

@ApiTags('pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Compra completa: assentos + lanches + pagamento → comprovante (protegido por JWT)' })
  checkout(@Body() checkoutDto: CheckoutDto, @GetUser() user: AuthUser) {
    return this.pedidosService.checkout(checkoutDto, user.id);
  }

  @Get('meus')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar os pedidos/ingressos do usuário autenticado (para sync local)' })
  meus(@GetUser() user: AuthUser) {
    return this.pedidosService.meusPedidos(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Fechar um novo pedido (Calcula o valor total automaticamente)' })
  create(@Body() createPedidoDto: CreatePedidoDto) {
    return this.pedidosService.create(createPedidoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os pedidos e seus totais' })
  findAll() {
    return this.pedidosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um pedido específico e seus detalhes' })
  findOne(@Param('id') id: string) {
    return this.pedidosService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um pedido (Bloqueado por regra de negócio)' })
  update(@Param('id') id: string, @Body() updatePedidoDto: UpdatePedidoDto) {
    return this.pedidosService.update(+id, updatePedidoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar um pedido' })
  remove(@Param('id') id: string) {
    return this.pedidosService.remove(+id);
  }
}