import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';

@Injectable()
export class PostsService {
    constructor(private readonly prisma: PrismaService) {}

    async getPosts(skip: number = 0, take: number = 10) {
        return this.prisma.post.findMany({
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
                comments: {
                    take: 5, // Only recent 5 comments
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
                },
                likes: {
                    take: 5, // Only recent 5 likes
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
                },
                _count: {
                    select: {
                        comments: true,
                        likes: true,
                    },
                },
            },
        });
    }

    async createPost(userId: number, post: CreatePostDto) {
        return this.prisma.post.create({
            data: {
                url: post.url,
                caption: post.caption,
                lat: post.lat,
                lng: post.lng,
                userId,
            },
        });
    }

    async getPostById(id: number) {
        const post = await this.prisma.post.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        avatar: true,
                    },
                },
                comments: {
                    take: 5, // Only recent 5 comments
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
                },
                likes: {
                    take: 5, // Only recent 5 likes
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
                },
                _count: {
                    select: {
                        comments: true,
                        likes: true,
                    },
                },
            },
        });

        if (!post) {
            throw new Error('Post not found');
        }

        return post;
    }

    async updatePost(id: number, userId: number, post: UpdatePostDto) {
        // First, find the post to ensure it exists and belongs to the user
        const existingPost = await this.prisma.post.findUnique({
            where: { id },
        });

        if (!existingPost) {
            throw new Error('Post not found');
        }

        if (existingPost.userId !== userId) {
            throw new Error('Unauthorized to update this post');
        }

        return this.prisma.post.update({
            where: { id },
            data: post,
        });
    }

    async deletePost(id: number, userId: number) {
        // First, find the post to ensure it exists and belongs to the user
        const post = await this.prisma.post.findUnique({
            where: { id },
        });

        if (!post) {
            throw new Error('Post not found');
        }

        if (post.userId !== userId) {
            throw new Error('Unauthorized to delete this post');
        }

        return this.prisma.post.delete({
            where: { id },
        });
    }

    async getPostsByUser(userId: number, skip: number = 0, take: number = 10) {
        // Verify that the user exists
        const userExists = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!userExists) {
            throw new Error('User not found');
        }

        return this.prisma.post.findMany({
            where: { userId },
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
                comments: {
                    take: 5, // Only recent 5 comments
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
                },
                likes: {
                    take: 5, // Only recent 5 likes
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
                },
                _count: {
                    select: {
                        comments: true,
                        likes: true,
                    },
                },
            },
        });
    }
}