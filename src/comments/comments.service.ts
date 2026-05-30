import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createComment(userId: number, postId: number, createCommentDto: CreateCommentDto) {
    // Verify that the post exists
    const postExists = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!postExists) {
      throw new Error('Post not found');
    }

    return this.prisma.comment.create({
      data: {
        contents: createCommentDto.contents,
        userId,
        postId,
      },
    });
  }

  async findCommentsByPostId(postId: number, skip: number = 0, take: number = 10) {
    // Verify that the post exists
    const postExists = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!postExists) {
      throw new Error('Post not found');
    }

    return this.prisma.comment.findMany({
      where: { postId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });
  }

  async findCommentById(id: number) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    if (!comment) {
      throw new Error('Comment not found');
    }

    return comment;
  }

  async updateComment(id: number, userId: number, updateCommentDto: UpdateCommentDto) {
    // First, find the comment to ensure it exists and belongs to the user
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized to update this comment');
    }

    return this.prisma.comment.update({
      where: { id },
      data: updateCommentDto,
    });
  }

  async deleteComment(id: number, userId: number) {
    // First, find the comment to ensure it exists and belongs to the user
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized to delete this comment');
    }

    return this.prisma.comment.delete({
      where: { id },
    });
  }
}