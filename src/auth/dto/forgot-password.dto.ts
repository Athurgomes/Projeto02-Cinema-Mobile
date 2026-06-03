import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'joao@email.com', description: 'E-mail da conta a recuperar' })
  @IsEmail({}, { message: 'E-mail inválido.' })
  email: string;
}
