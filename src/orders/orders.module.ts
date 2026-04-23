import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';
import { OrdersService } from './orders.service';
import { ProductVariant } from '../products/entities/variant.entity';
import { Inventory } from '../inventory/entities/inventory.entity';
import { OrdersController } from './orders.controller';
import { AddressModule } from '../address/address.module';
import { OrdersGateway } from './orders.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Inventory, ProductVariant]),
    AddressModule,
  ],
  providers: [OrdersService, OrdersGateway],
  controllers: [OrdersController],
})
export class OrdersModule {}
