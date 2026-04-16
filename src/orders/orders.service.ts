import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Order } from './entities/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderItem } from './entities/order-item.entity';
import { ProductVariant } from '../products/entities/variant.entity';
import { Inventory } from '../inventory/entities/inventory.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,

    @InjectRepository(Inventory)
    private inventoryRepo: Repository<Inventory>,

    @InjectRepository(ProductVariant)
    private variantRepo: Repository<ProductVariant>,
  ) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      let totalAmount = 0;
      const orderItems: OrderItem[] = [];

      for (const item of dto.items) {
        const variant = await manager.findOne(ProductVariant, {
          where: { id: item.variantId },
        });

        if (!variant) {
          throw new NotFoundException('Variant not found');
        }

        const inventory = await manager.findOne(Inventory, {
          where: {
            variant: { id: item.variantId },
            vendor: { id: dto.vendorId },
          },
          relations: ['vendor', 'variant'],
          lock: { mode: 'pessimistic_write' },
        });

        if (!inventory) {
          throw new NotFoundException('Inventory not found');
        }

        if (inventory.stockQuantity < item.quantity) {
          throw new BadRequestException('Insufficient stock');
        }

        // reduce stock safely
        inventory.stockQuantity -= item.quantity;
        await manager.save(inventory);

        const itemTotal = Number(inventory.price) * item.quantity;
        totalAmount += itemTotal;

        const orderItem = manager.create(OrderItem, {
          variant,
          quantity: item.quantity,
          price: inventory.price,
        });

        orderItems.push(orderItem);
      }

      const order = manager.create(Order, {
        vendor: { id: dto.vendorId },
        totalAmount,
        status: 1,
        items: orderItems,
      });

      return manager.save(order);
    });
  }

  async getOrder(id: string): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['items', 'items.variant'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }
}
