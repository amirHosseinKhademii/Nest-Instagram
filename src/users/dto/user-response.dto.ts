export class UserResponseDto {
  id: number;
  username: string;
  bio: string | null;
  avatar: string | null;
  phone: string | null;
  email: string | null;
  status: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}