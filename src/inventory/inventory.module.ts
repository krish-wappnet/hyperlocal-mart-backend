import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventory } from './entities/inventory.entity';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { Vendor } from '../vendors/entities/vendor.entity';
import { ProductVariant } from '../products/entities/variant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory, Vendor, ProductVariant])],
  providers: [InventoryService],
  controllers: [InventoryController],
})
export class InventoryModule {}
