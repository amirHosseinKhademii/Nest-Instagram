import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findProfile(userId: number): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const { password, ...result } = user;
    return new UserResponseDto(result);
  }

  async updateProfile(
    userId: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Check if email is being updated and already exists
    if (updateUserDto.email) {
      const emailExists = await this.prisma.user.findFirst({
        where: {
          email: updateUserDto.email,
          id: { not: userId },
        },
      });

      if (emailExists) {
        throw new Error('Email already in use');
      }
    }

    // Check if username is being updated and already exists
    if (updateUserDto.username) {
      const usernameExists = await this.prisma.user.findFirst({
        where: {
          username: updateUserDto.username,
          id: { not: userId },
        },
      });

      if (usernameExists) {
        throw new Error('Username already taken');
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
    });

    const { password, ...result } = user;
    return new UserResponseDto(result);
  }

  async findById(id: number): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const { password, ...result } = user;
    return new UserResponseDto(result);
  }

  async findAll(
    skip: number = 0,
    take: number = 10,
  ): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany({
      skip,
      take,
      select: {
        id: true,
        username: true,
        bio: true,
        avatar: true,
        phone: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return users.map(user => new UserResponseDto(user));
  }
}