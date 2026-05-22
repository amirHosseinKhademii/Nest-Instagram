import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';

@Injectable()
export class PostsService {
    constructor(private readonly prisma: PrismaService) {}

    async getPosts() {
        return this.prisma.post.findMany();
    }

    async createPost(post: CreatePostDto) {
        return this.prisma.post.create({
            data: {
                url: post.url,
                caption: post.caption,
                lat: post.lat,
                lng: post.lng,
                user: {
                    connect: { id: 1 },
                },
            },
        });
    }
    
    async updatePost(id: number, post: UpdatePostDto) {
        return this.prisma.post.update({
            where: { id },
            data: post,
        });
    }
    
    
    async deletePost(id: number) {
        return this.prisma.post.delete({
            where: { id },
        });
    }
}
