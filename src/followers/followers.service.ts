import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFollowerDto } from './dto/create-follower.dto';

@Injectable()
export class FollowersService {
  constructor(private readonly prisma: PrismaService) {}

  async followUser(followerId: number, createFollowerDto: CreateFollowerDto) {
    const { leaderId } = createFollowerDto;

    // Prevent users from following themselves
    if (followerId === leaderId) {
      throw new Error('You cannot follow yourself');
    }

    // Verify that the leader (user to follow) exists
    const leaderExists = await this.prisma.user.findUnique({
      where: { id: leaderId },
    });

    if (!leaderExists) {
      throw new Error('User to follow not found');
    }

    // Check if already following (unique constraint will catch this, but better error message)
    const existingFollow = await this.prisma.follower.findFirst({
      where: {
        followerId,
        leaderId,
      },
    });

    if (existingFollow) {
      throw new Error('You are already following this user');
    }

    return this.prisma.follower.create({
      data: {
        followerId,
        leaderId,
      },
    });
  }

  async unfollowUser(followerId: number, followId: number) {
    const follow = await this.prisma.follower.findUnique({
      where: { id: followId },
    });

    if (!follow) {
      throw new Error('Follow relationship not found');
    }

    if (follow.followerId !== followerId) {
      throw new Error('Unauthorized to unfollow this user');
    }

    return this.prisma.follower.delete({
      where: { id: followId },
    });
  }

  async getFollowers(userId: number, skip: number = 0, take: number = 10) {
    // Get users who are following the specified user (leaderId = userId)
    return this.prisma.follower.findMany({
      where: { leaderId: userId },
      skip,
      take,
      include: {
        follower: {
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

  async getFollowing(userId: number, skip: number = 0, take: number = 10) {
    // Get users that the specified user is following (followerId = userId)
    return this.prisma.follower.findMany({
      where: { followerId: userId },
      skip,
      take,
      include: {
        leader: {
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

  async checkFollow(followerId: number, leaderId: number) {
    const follow = await this.prisma.follower.findFirst({
      where: {
        followerId,
        leaderId,
      },
    });

    return !!follow; // Returns true if follows, false otherwise
  }
}