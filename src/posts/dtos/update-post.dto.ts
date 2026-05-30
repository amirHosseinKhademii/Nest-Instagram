import { IsOptional, IsString, IsNumber, IsLatitude, IsLongitude, MaxLength } from "class-validator";

export class UpdatePostDto {
    @IsOptional()
    @IsString()
    @MaxLength(200)
    url?: string;

    @IsOptional()
    @IsString()
    @MaxLength(240)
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