import {
  BadRequestException,
  Injectable,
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

  async addInventory(dto: CreateInventoryDto) {
    const vendor = await this.vendorRepo.findOne({
      where: { id: dto.vendorId },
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
  }

  async updateStock(id: string, dto: UpdateInventoryDto) {
    const inventory = await this.inventoryRepo.findOne({
      where: { id },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }

    inventory.stockQuantity = dto.stockQuantity;

    return this.inventoryRepo.save(inventory);
  }

  async getVendorInventory(vendorId: string) {
    return this.inventoryRepo.find({
      where: {
        vendor: { id: vendorId },
      },
      relations: ['variant', 'variant.product'],
    });
  }
}
