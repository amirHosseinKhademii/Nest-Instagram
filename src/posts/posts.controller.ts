import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request, ParseIntPipe, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PostsService } from './posts.service';
import { UpdatePostDto } from './dtos/update-post.dto';
import { CreatePostDto } from './dtos/create-post.dto';

@UseGuards(JwtAuthGuard)
@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Get("/")
    getPosts(
        @Query('skip', ParseIntPipe) skip: number = 0,
        @Query('take', ParseIntPipe) take: number = 10,
    ) {
        return this.postsService.getPosts(skip, take);
    }

    @Get("/:id")
    getPostById(@Param('id', ParseIntPipe) id: number) {
        return this.postsService.getPostById(id);
    }

    @Get("/user/:userId")
    getPostsByUser(
        @Param('userId', ParseIntPipe) userId: number,
        @Query('skip', ParseIntPipe) skip: number = 0,
        @Query('take', ParseIntPipe) take: number = 10,
    ) {
        return this.postsService.getPostsByUser(userId, skip, take);
    }

    @Post("/")
    createPost(
        @Request() req,
        @Body() body: CreatePostDto,
    ) {
        return this.postsService.createPost(req.user.id, body);
    }

    @Put("/:id")
    editPost(
        @Request() req,
        @Body() body: UpdatePostDto,
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.postsService.updatePost(id, req.user.id, body);
    }

    @Delete("/:id")
    deletePost(
        @Request() req,
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.postsService.deletePost(id, req.user.id);
    }
}