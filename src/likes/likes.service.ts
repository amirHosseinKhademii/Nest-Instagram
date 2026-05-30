import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateLikeDto } from './dto/create-like.dto';

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async createLike(userId: number, createLikeDto: CreateLikeDto) {
    const { postId, commentId } = createLikeDto;

    // Validate that exactly one of postId or commentId is provided
    if ((postId === undefined) === (commentId === undefined)) {
      // This means both are undefined or both are provided
      throw new Error('Exactly one of postId or commentId must be provided');
    }

    // If postId is provided, verify the post exists
    if (postId !== undefined) {
      const postExists = await this.prisma.post.findUnique({
        where: { id: postId },
      });
      if (!postExists) {
        throw new Error('Post not found');
      }
    }

    // If commentId is provided, verify the comment exists
    if (commentId !== undefined) {
      const commentExists = await this.prisma.comment.findUnique({
        where: { id: commentId },
      });
      if (!commentExists) {
        throw new Error('Comment not found');
      }
    }

    // Check if the like already exists (unique constraint will catch this, but we can check for a better error)
    const existingLike = await this.prisma.like.findFirst({
      where: {
        userId,
        postId: postId ?? null,
        commentId: commentId ?? null,
      },
    });

    if (existingLike) {
      throw new Error('You have already liked this item');
    }

    return this.prisma.like.create({
      data: {
        userId,
        postId: postId ?? null,
        commentId: commentId ?? null,
      },
    });
  }

  async removeLike(id: number, userId: number) {
    const like = await this.prisma.like.findUnique({
      where: { id },
    });

    if (!like) {
      throw new Error('Like not found');
    }

    if (like.userId !== userId) {
      throw new Error('Unauthorized to remove this like');
    }

    return this.prisma.like.delete({
      where: { id },
    });
  }

  async getLikesForPost(postId: number, skip: number = 0, take: number = 10) {
    // Verify that the post exists
    const postExists = await this.prisma.post.findUnique({
      where: { id: postId },
    });
    if (!postExists) {
      throw new Error('Post not found');
    }

    return this.prisma.like.findMany({
      where: { postId },
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLikesForComment(commentId: number, skip: number = 0, take: number = 10) {
    // Verify that the comment exists
    const commentExists = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });
    if (!commentExists) {
      throw new Error('Comment not found');
    }

    return this.prisma.like.findMany({
      where: { commentId },
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLikesByUser(userId: number, skip: number = 0, take: number = 10) {
    return this.prisma.like.findMany({
      where: { userId },
      skip,
      take,
      include: {
        post: {
          select: {
            id: true,
            url: true,
            caption: true,
          },
        },
        comment: {
          select: {
            id: true,
            contents: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}