import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Order } from './entities/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderItem } from './entities/order-item.entity';
import { ProductVariant } from '../products/entities/variant.entity';
import { Inventory } from '../inventory/entities/inventory.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from '../common/enums/order-status.enum';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Address } from '../address/entities/address.entity';
import { Vendor } from '../vendors/entities/vendor.entity';
import { DistanceUtil } from '../common/utils/distance.util';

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

    private eventEmitter: EventEmitter2,
  ) {}

  private readonly logger = new Logger(OrdersService.name);

  async createOrder(dto: CreateOrderDto, userId: number): Promise<Order> {
    try {
      this.logger.log(`Creating order for vendor ${dto.vendorId}`);

      return this.dataSource.transaction(async (manager) => {
        let totalAmount = 0;
        const orderItems: OrderItem[] = [];

        const address = await manager.findOne(Address, {
          where: {
            id: dto.addressId,
            user: { id: userId },
          },
        });

        console.log('Address found:', address);
        if (!address) {
          throw new NotFoundException('Address not found');
        }

        const vendor = await manager.findOne(Vendor, {
          where: { id: dto.vendorId },
        });

        if (!vendor) {
          throw new NotFoundException('Vendor not found');
        }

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

          const itemTotal = Number(inventory.price) * item.quantity;
          totalAmount += itemTotal;

          const orderItem = manager.create(OrderItem, {
            variant,
            quantity: item.quantity,
            price: inventory.price,
          });

          orderItems.push(orderItem);
        }
        const distance = DistanceUtil.calculateDistance(
          address.latitude,
          address.longitude,
          vendor.latitude,
          vendor.longitude,
        );

        if (distance > vendor.deliveryRadiusKm) {
          throw new BadRequestException('Vendor not in delivery range');
        }

        const order = manager.create(Order, {
          vendor: { id: dto.vendorId },
          address: { id: dto.addressId },
          totalAmount,
          status: 1,
          items: orderItems,
          user: { id: userId },
        });
        console.log('Order created:', order);
        this.logger.log(
          `Creating order for vendor ${dto.vendorId} with ${dto.items.length} items`,
        );

        const savedOrder = await manager.save(order);
        this.eventEmitter.emit('order.created', {
          orderId: order.id,
          items: order.items.map((item) => ({
            variantId: item.variant.id,
            quantity: item.quantity,
          })),
          vendorId: order.vendor.id,
        });
        return savedOrder;
      });
    } catch (error: unknown) {
      this.logger.error(
        `Order creation failed: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async getOrder(id: string, userId: number): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id, user: { id: userId } },
      relations: ['items', 'items.variant'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id },
        relations: ['items', 'items.variant', 'vendor'],
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException('Order already cancelled');
      }

      if (order.status === OrderStatus.DELIVERED) {
        throw new BadRequestException('Cannot modify delivered order');
      }

      if (
        order.status === OrderStatus.PENDING &&
        dto.status === OrderStatus.DELIVERED
      ) {
        throw new BadRequestException(
          'Order must be confirmed before delivery',
        );
      }
      order.status = dto.status;

      const updateOrder = await manager.save(order);

      if (dto.status === OrderStatus.CANCELLED) {
        this.eventEmitter.emit('order.cancelled', {
          orderId: updateOrder.id,
          items: order.items.map((item) => ({
            variantId: item.variant.id,
            quantity: item.quantity,
          })),
          vendorId: order.vendor.id,
        });
      }

      return updateOrder;
    });
  }
}
