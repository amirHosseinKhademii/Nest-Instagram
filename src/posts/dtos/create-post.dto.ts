import { IsString, IsOptional, IsNumber, IsLatitude, IsLongitude } from 'class-validator';
export class CreatePostDto {
    @IsString()
    url: string;

    @IsOptional()
    @IsString()
    caption?: string;

    @IsOptional()
    @IsNumber()
    @IsLatitude()
    lat?: number;
    
    @IsOptional()
    @IsNumber()
    @IsLongitude()
    lng?: number;
}