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
import { OrdersGateway } from './orders.gateway';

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

    private ordersGateway: OrdersGateway,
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

        if (!address) {
          throw new NotFoundException('Address not found');
        }

        const vendor = await manager.findOne(Vendor, {
          where: { id: dto.vendorId },
        });

        if (!vendor) {
          throw new NotFoundException('Vendor not found');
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

        const order = manager.create(Order, {
          vendor: { id: dto.vendorId },
          address: { id: dto.addressId },
          totalAmount,
          status: OrderStatus.PENDING,
          items: orderItems,
          user: { id: userId },
        });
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
      relations: ['items', 'items.variant', 'vendor', 'address'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatusInternal(id: string, status: OrderStatus) {
    const order = await this.orderRepo.findOne({ where: { id } });

    if (!order) return;

    if (order.status === OrderStatus.CANCELLED) return;

    const now = new Date();

    if (status === OrderStatus.OUT_FOR_DELIVERY) {
      order.outForDeliveryAt = now;
    }

    if (status === OrderStatus.DELIVERED) {
      order.deliveredAt = now;
    }

    order.status = status;

    await this.orderRepo.save(order);
    this.ordersGateway.sendOrderUpdate(order.id, order.status);
  }
  private validateStatusTransition(current: OrderStatus, next: OrderStatus) {
    const validTransitions = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.CANCELLED,
      ],
      [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
    };

    const allowed = validTransitions[current] || [];

    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Invalid status transition from ${current} to ${next}`,
      );
    }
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

      this.validateStatusTransition(order.status, dto.status);

      const now = new Date();

      if (dto.status === OrderStatus.CONFIRMED) {
        order.confirmedAt = now;
      }

      if (dto.status === OrderStatus.OUT_FOR_DELIVERY) {
        order.outForDeliveryAt = now;
      }

      if (dto.status === OrderStatus.DELIVERED) {
        order.deliveredAt = now;
      }

      if (dto.status === OrderStatus.CANCELLED) {
        this.logger.log(`Restoring stock for cancelled order ${order.id}`);

        for (const item of order.items) {
          const inventory = await manager.findOne(Inventory, {
            where: {
              variant: { id: item.variant.id },
              vendor: { id: order.vendor.id },
            },
            lock: { mode: 'pessimistic_write' },
          });

          if (!inventory) {
            throw new NotFoundException('Inventory not found');
          }

          inventory.stockQuantity += item.quantity;
          await manager.save(inventory);
        }
      }

      order.status = dto.status;

      const updatedOrder = await manager.save(order);
      this.ordersGateway.sendOrderUpdate(updatedOrder.id, updatedOrder.status);

      if (dto.status === OrderStatus.CONFIRMED) {
        setTimeout(() => {
          void this.updateOrderStatusInternal(
            updatedOrder.id,
            OrderStatus.OUT_FOR_DELIVERY,
          );
        }, 5000);

        setTimeout(() => {
          void this.updateOrderStatusInternal(
            updatedOrder.id,
            OrderStatus.DELIVERED,
          );
        }, 10000);
      }

      return updatedOrder;
    });
  }
}
