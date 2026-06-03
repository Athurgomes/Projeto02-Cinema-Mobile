import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

// Nunca expomos o hash da senha nas respostas.
const SAFE_SELECT = {
  id: true,
  email: true,
  name: true,
  createdAt: true,
  updateAt: true,
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const password = await bcrypt.hash(createUserDto.password, 10);
    return this.prisma.user.create({
      data: { ...createUserDto, password },
      select: SAFE_SELECT,
    });
  }

  findAll() {
    return this.prisma.user.findMany({ select: SAFE_SELECT });
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({ where: { id }, select: SAFE_SELECT });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const data: Record<string, unknown> = { ...updateUserDto };
    if (typeof data.password === 'string') {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return this.prisma.user.update({
      where: { id },
      data,
      select: SAFE_SELECT,
    });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id }, select: SAFE_SELECT });
  }
}
