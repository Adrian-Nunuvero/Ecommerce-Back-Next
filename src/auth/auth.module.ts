import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    // Registramos el módulo JWT de NestJS
    JwtModule.register({
      global: true, // Lo hacemos global para poder usarlo en guards más adelante
      secret: 'clave_secreta_super_segura_desarrollo_123', // Firma de seguridad del token
      signOptions: { expiresIn: '1d' }, // Expira en 1 día
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}