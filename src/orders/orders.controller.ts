import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CheckoutDto } from '../auth/dto/checkout.dto';
import { AuthGuard } from '../auth/guards/auth.guard';

@Controller('orders')
@UseGuards(AuthGuard) // Asegura que solo entren usuarios autenticados
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  async checkout(@Request() req: any, @Body() checkoutDto: CheckoutDto) {
    const userId = req.user.sub; // Obtenido del payload inyectado por AuthGuard
    return this.ordersService.checkout(userId, checkoutDto);
  }
}