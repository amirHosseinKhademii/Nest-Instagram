import { Controller, Post, Delete, Get, Param, Body, UseGuards, Request, ParseIntPipe, Query } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { LikesService } from './likes.service';
import { CreateLikeDto } from './dto/create-like.dto';

@UseGuards(JwtAuthGuard)
@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  createLike(
    @Request() req,
    @Body() createLikeDto: CreateLikeDto,
  ) {
    return this.likesService.createLike(req.user.id, createLikeDto);
  }

  @Delete(':id')
  removeLike(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.likesService.removeLike(id, req.user.id);
  }

  @Get('post/:postId')
  getLikesForPost(
    @Param('postId', ParseIntPipe) postId: number,
    @Query('skip', ParseIntPipe) skip: number = 0,
    @Query('take', ParseIntPipe) take: number = 10,
  ) {
    return this.likesService.getLikesForPost(postId, skip, take);
  }

  @Get('comment/:commentId')
  getLikesForComment(
    @Param('commentId', ParseIntPipe) commentId: number,
    @Query('skip', ParseIntPipe) skip: number = 0,
    @Query('take', ParseIntPipe) take: number = 10,
  ) {
    return this.likesService.getLikesForComment(commentId, skip, take);
  }

  @Get('user/:userId')
  getLikesByUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('skip', ParseIntPipe) skip: number = 0,
    @Query('take', ParseIntPipe) take: number = 10,
  ) {
    return this.likesService.getLikesByUser(userId, skip, take);
  }
}