import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CheckoutDto } from '../auth/dto/checkout.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(userId: number, checkoutDto: CheckoutDto) {
    const { items } = checkoutDto;

    if (items.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }

    // Usamos transacciones de base de datos para asegurar consistencia
    return this.prisma.$transaction(async (tx) => {
      // 1. Obtener datos del usuario
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      let total = 0;
      
      // CORRECCIÓN DE TIPO: Evita el error de inferencia "never[]"
      const verifiedItems: {
        productId: number;
        quantity: number;
        price: number;
        currentStock: number;
      }[] = [];

      // 2. Validar stock de cada producto y acumular el costo
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) {
          throw new NotFoundException(`Producto con ID #${item.productId} no encontrado`);
        }

        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para "${product.name}". Disponible: ${product.stock}, Solicitado: ${item.quantity}`
          );
        }

        const itemTotal = product.price * item.quantity;
        total += itemTotal;

        verifiedItems.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
          currentStock: product.stock,
        });
      }

      // 3. Validar si el dinero demo alcanza
      if (user.balance < total) {
        throw new BadRequestException(
          `Saldo demo insuficiente. Tienes $${user.balance.toFixed(2)}, total de compra: $${total.toFixed(2)}`
        );
      }

      // 4. Actualizar stocks de productos
      for (const item of verifiedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: item.currentStock - item.quantity },
        });
      }

      // 5. Restar saldo al usuario
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { balance: user.balance - total },
      });

      // 6. Registrar la Orden con sus ítems en cascada
      const order = await tx.order.create({
        data: {
          userId: user.id,
          total,
          items: {
            create: verifiedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      return {
        success: true,
        newBalance: updatedUser.balance,
        order,
      };
    });
  }
}