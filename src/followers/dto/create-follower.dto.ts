import { IsInt, Min, IsNotEmpty } from 'class-validator';

export class CreateFollowerDto {
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  leaderId: number; // The ID of the user to follow (the person being followed)
}