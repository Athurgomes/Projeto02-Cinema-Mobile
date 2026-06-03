import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class AssentoSelecionadoDto {
  @ApiProperty({ example: 'A1', description: 'Identificação do assento escolhido' })
  @IsString()
  @IsNotEmpty()
  assento: string;

  @ApiProperty({ example: 'Inteira', description: 'Tipo do ingresso (Inteira, Meia, VIP)' })
  @IsString()
  @IsNotEmpty()
  tipo: string;
}

export class CheckoutDto {
  @ApiProperty({ example: 1, description: 'ID da sessão escolhida' })
  @IsInt()
  @IsNotEmpty()
  sessaoId: number;

  @ApiProperty({ type: [AssentoSelecionadoDto], description: 'Assentos escolhidos com seus tipos' })
  @IsArray()
  @ArrayMinSize(1, { message: 'Selecione ao menos um assento.' })
  @ValidateNested({ each: true })
  @Type(() => AssentoSelecionadoDto)
  assentos: AssentoSelecionadoDto[];

  @ApiProperty({ example: [1, 2], description: 'IDs dos lanches/combos (opcional)', required: false })
  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  lanchesIds?: number[];

  @ApiProperty({ example: 'PIX', description: 'Forma de pagamento (PIX, Cartão de Crédito, etc.)' })
  @IsString()
  @IsNotEmpty({ message: 'Selecione a forma de pagamento.' })
  formaPagamento: string;
}
