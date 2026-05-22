import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PostsService } from './posts.service';
import { UpdatePostDto } from './dtos/update-post.dto';
import { CreatePostDto } from './dtos/create-post.dto';

@UseGuards(JwtAuthGuard)
@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Get("/")
    getPosts() {
        return this.postsService.getPosts();
    }

    @Post("/")
    createPost(@Body() body: CreatePostDto) {
        return this.postsService.createPost(body);

    }

    @Put("/")
    editPost(@Body() body: UpdatePostDto, @Param("id", ParseIntPipe) id: number) {
        return this.postsService.updatePost(id, body);

    }

    @Delete("/:id")
    deletePost(@Param("id", ParseIntPipe) id: number) {
        return this.postsService.deletePost(id);
    }

}
