import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class CreateProductDto {
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'el nombre es obligatorio' })
    name!: string;

    @IsString({ message: 'La descripcion debe ser un texto' })
    @IsOptional()
    description?: string;

    @IsNumber({}, { message: 'El precio debe ser un numero'})
    @IsPositive({ message: 'El precio debe ser mayor a 0'})
    price!: number;

    @IsNumber({}, { message: 'El stock debe ser un numero'})
    @Min(0, { message: 'El stock minimo es 0'})
    stock!: number;

    @IsString({ message: 'La URL de la imagen debe ser un texto' })
    @IsOptional()
    imageUrl?: string;
}