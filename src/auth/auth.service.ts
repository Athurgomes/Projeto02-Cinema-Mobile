import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  // Gera o token JWT e devolve junto os dados públicos do usuário.
  private async signToken(user: { id: number; email: string; name: string | null }) {
    const payload = { sub: user.id, email: user.email };
    const access_token = await this.jwt.signAsync(payload);
    return {
      access_token,
      user: { id: user.id, email: user.email, name: user.name },
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Já existe um usuário com este e-mail.');

    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, name: dto.name, password: hash },
    });
    return this.signToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('E-mail ou senha inválidos.');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('E-mail ou senha inválidos.');

    return this.signToken(user);
  }

  // Recuperação de senha SIMULADA: gera um código de 6 dígitos e o retorna no corpo
  // da resposta (em produção, seria enviado por e-mail/SMS).
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new NotFoundException('Não encontramos uma conta com este e-mail.');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // válido por 15 minutos

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetCode: code, resetCodeExpires: expires },
    });

    return {
      message:
        'Código de recuperação gerado. (Simulado — em produção seria enviado por e-mail.)',
      email: user.email,
      resetCode: code, // exibido no app para fins didáticos
      expiresAt: expires,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.resetCode || !user.resetCodeExpires) {
      throw new BadRequestException('Nenhuma solicitação de recuperação encontrada para este e-mail.');
    }
    if (user.resetCode !== dto.code) {
      throw new BadRequestException('Código de recuperação inválido.');
    }
    if (user.resetCodeExpires.getTime() < Date.now()) {
      throw new BadRequestException('Código de recuperação expirado. Solicite um novo.');
    }

    const hash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hash, resetCode: null, resetCodeExpires: null },
    });

    return { message: 'Senha redefinida com sucesso. Faça login com a nova senha.' };
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');
    return { id: user.id, email: user.email, name: user.name };
  }
}
