import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from './dto/login.dto';
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) {}

    async register(registerDto: RegisterDto) {
        const { email, password, name, role } = registerDto;

        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new BadRequestException('El correo electronico ya esta registrado');
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        const user = await this.prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: role ?? 'USER',
                balance: 1000.00, // Balance por defecto
            },
        });

        const { password: _, ...result } = user;
        return result;
    }

    async login(loginDto: LoginDto) {
        const { email, password } = loginDto;

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('Credenciales invalidas');
        }

        const isPasswordValid = bcrypt.compareSync(password, user.password);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Credenciales invalidas');
        }

        const payload = { sub: user.id, email: user.email, role: user.role };

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                balance: user.balance, // <-- AGREGADO AL RETORNO
            },
            token: await this.jwtService.signAsync(payload),
        };
    }
}