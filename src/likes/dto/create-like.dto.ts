import { IsOptional, IsInt, Min, IsNotEmpty } from 'class-validator';

export class CreateLikeDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  postId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  commentId?: number;

  // Custom validation: exactly one of postId or commentId must be provided
  // We'll handle this in the service layer or with a custom validator if needed.
}