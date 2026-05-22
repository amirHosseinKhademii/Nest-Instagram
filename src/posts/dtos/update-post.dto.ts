import { IsOptional, IsString, IsNumber,IsLatitude, IsLongitude } from "class-validator";

export class UpdatePostDto {
    @IsOptional()
    @IsString()
    url?: string;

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