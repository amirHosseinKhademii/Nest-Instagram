import { Controller, Post, Delete, Get, Param, Body, UseGuards, Request, ParseIntPipe, Query } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { FollowersService } from './followers.service';
import { CreateFollowerDto } from './dto/create-follower.dto';

@UseGuards(JwtAuthGuard)
@Controller('followers')
export class FollowersController {
  constructor(private readonly followersService: FollowersService) {}

  @Post()
  followUser(
    @Request() req,
    @Body() createFollowerDto: CreateFollowerDto,
  ) {
    return this.followersService.followUser(req.user.id, createFollowerDto);
  }

  @Delete(':id')
  unfollowUser(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.followersService.unfollowUser(req.user.id, id);
  }

  @Get('followers/:userId')
  getFollowers(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('skip', ParseIntPipe) skip: number = 0,
    @Query('take', ParseIntPipe) take: number = 10,
  ) {
    return this.followersService.getFollowers(userId, skip, take);
  }

  @Get('following/:userId')
  getFollowing(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('skip', ParseIntPipe) skip: number = 0,
    @Query('take', ParseIntPipe) take: number = 10,
  ) {
    return this.followersService.getFollowing(userId, skip, take);
  }

  @Get('check/:followerId/:leaderId')
  checkFollow(
    @Param('followerId', ParseIntPipe) followerId: number,
    @Param('leaderId', ParseIntPipe) leaderId: number,
  ) {
    // For security, we might want to check if the authenticated user matches followerId
    // But for now, let's allow anyone to check any follow relationship
    return this.followersService.checkFollow(followerId, leaderId);
  }
}