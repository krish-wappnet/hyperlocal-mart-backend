import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Inventory } from './entities/inventory.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { Vendor } from '../vendors/entities/vendor.entity';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { ProductVariant } from '../products/entities/variant.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepo: Repository<Inventory>,

    @InjectRepository(Vendor)
    private vendorRepo: Repository<Vendor>,

    @InjectRepository(ProductVariant)
    private variantRepo: Repository<ProductVariant>,
  ) {}

  private readonly logger = new Logger(InventoryService.name);

  async addInventory(dto: CreateInventoryDto, userId: number) {
    try {
      this.logger.log(
        `Adding inventory for vendor ${dto.vendorId} and variant ${dto.variantId}`,
      );
      const vendor = await this.vendorRepo.findOne({
        where: {
          id: dto.vendorId,
          owner: { id: userId },
        },
      });

      if (!vendor) {
        throw new NotFoundException('Vendor not found');
      }

      const variant = await this.variantRepo.findOne({
        where: { id: dto.variantId },
      });

      if (!variant) {
        throw new NotFoundException('Variant not found');
      }

      const existing = await this.inventoryRepo.findOne({
        where: {
          vendor: { id: dto.vendorId },
          variant: { id: dto.variantId },
        },
      });

      if (existing) {
        throw new BadRequestException(
          'Inventory already exists for this vendor + variant',
        );
      }

      const inventory = this.inventoryRepo.create({
        vendor,
        variant,
        stockQuantity: dto.stockQuantity,
        price: dto.price,
      });

      return this.inventoryRepo.save(inventory);
    } catch (error: unknown) {
      this.logger.error(
        `Failed to add inventory: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async updateStock(id: string, dto: UpdateInventoryDto, userId: number) {
    try {
      this.logger.log(
        `Updating stock for inventory ${id} to ${dto.stockQuantity}`,
      );
      const inventory = await this.inventoryRepo.findOne({
        where: { id, vendor: { owner: { id: userId } } },
      });

      if (!inventory) {
        throw new NotFoundException('Inventory not found');
      }

      inventory.stockQuantity = dto.stockQuantity;

      return this.inventoryRepo.save(inventory);
    } catch (error: unknown) {
      this.logger.error(
        `Failed to update stock: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async getVendorInventory(userId: number) {
    return this.inventoryRepo.find({
      where: {
        vendor: {
          owner: { id: userId },
        },
      },
      relations: ['variant', 'variant.product'],
    });
  }

  async reduceStock(orderPayload: any) {
    try {
      await this.inventoryRepo.manager.transaction(async (manager) => {
        for (const item of orderPayload.items) {
          const inventory = await manager.findOne(Inventory, {
            where: {
              vendor: { id: orderPayload.vendorId },
              variant: { id: item.variantId },
            },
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
        }
      });
    } catch (error: unknown) {
      this.logger.error(
        `Failed to reduce stock: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async restoreStock(orderPayload: any) {
    try {
      await this.inventoryRepo.manager.transaction(async (manager) => {
        for (const item of orderPayload.items) {
          const inventory = await manager.findOne(Inventory, {
            where: {
              vendor: { id: orderPayload.vendorId },
              variant: { id: item.variantId },
            },
            lock: { mode: 'pessimistic_write' },
          });

          if (!inventory) {
            this.logger.warn(
              `Inventory not found while restoring stock for vendor ${orderPayload.vendorId} and variant ${item.variantId}`,
            );
            continue;
          }

          // restore stock safely
          inventory.stockQuantity += item.quantity;
          await manager.save(inventory);
        }
      });
    } catch (error: unknown) {
      this.logger.error(
        `Failed to restore stock: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
