export class UserResponseDto {
  id: number;
  username: string;
  bio?: string;
  avatar?: string;
  phone?: string;
  email?: string;
  status?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}