import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@UseGuards(JwtAuthGuard)
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  createComment(
    @Request() req,
    @Body('postId', ParseIntPipe) postId: number,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.createComment(req.user.id, postId, createCommentDto);
  }

  @Get('post/:postId')
  getCommentsByPost(
    @Param('postId', ParseIntPipe) postId: number,
  ) {
    return this.commentsService.findCommentsByPostId(postId);
  }

  @Get(':id')
  getCommentById(@Param('id', ParseIntPipe) id: number) {
    return this.commentsService.findCommentById(id);
  }

  @Put(':id')
  updateComment(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
  ) {
    return this.commentsService.updateComment(id, req.user.id, updateCommentDto);
  }

  @Delete(':id')
  deleteComment(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.commentsService.deleteComment(id, req.user.id);
  }
}