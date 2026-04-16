import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
} from 'typeorm';
import { Vendor } from '../../vendors/entities/vendor.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatus } from '../../common/enums/ order-status.enum';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Order {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ type: () => Vendor })
  @ManyToOne(() => Vendor, (vendor) => vendor.orders)
  vendor!: Vendor;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PENDING })
  @Column()
  status!: OrderStatus; // PENDING, CONFIRMED, DELIVERED

  @ApiProperty({ example: 999.99 })
  @Column('decimal')
  totalAmount!: number;

  @ApiProperty({ type: () => [OrderItem] })
  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
  })
  items!: OrderItem[];
}
