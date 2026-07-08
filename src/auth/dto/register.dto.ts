import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";
import { Role } from '../../generated/client';

export class RegisterDto {
    @IsEmail({}, { message: 'El formato de email no es válido' })
    @IsNotEmpty({ message: 'El email es obligatorio' })
    email!: string;

    @IsString({ message: 'La contraseña debe ser un texto' })
    @IsNotEmpty({ message: 'La contraseña es obligatoria' })
    @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
    password!: string;

    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    name!: string;

    @IsEnum(Role, { message: 'El rol debe ser USER o ADMIN' })
    @IsOptional()
    role?: Role;
}