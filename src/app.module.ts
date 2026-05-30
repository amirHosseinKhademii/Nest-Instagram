import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { PostsModule } from './posts/posts.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CommentsModule } from './comments/comments.module';
import { LikesModule } from './likes/likes.module';
import { FollowersModule } from './followers/followers.module';

@Module({
  imports: [PrismaModule, PostsModule, AuthModule, UsersModule, CommentsModule, LikesModule, FollowersModule],
})
export class AppModule { }
