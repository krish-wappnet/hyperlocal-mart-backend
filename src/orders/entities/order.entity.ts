import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
} from 'typeorm';
import { Vendor } from '../../vendors/entities/vendor.entity';
import { OrderItem } from './order-item.entity';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { User } from '../../users/entities/users.entity';
import { Address } from '../../address/entities/address.entity';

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

  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, (user) => user.orders)
  user!: User;

  @ApiProperty({ type: () => Address })
  @ManyToOne(() => Address)
  address!: Address;

  @ApiProperty({ nullable: true, example: '2024-01-01T12:00:00Z' })
  @Column({ nullable: true })
  confirmedAt?: Date;

  @ApiProperty({ nullable: true, example: '2024-01-01T12:00:00Z' })
  @Column({ nullable: true })
  outForDeliveryAt?: Date;

  @ApiProperty({ nullable: true, example: '2024-01-01T12:00:00Z' })
  @Column({ nullable: true })
  deliveredAt?: Date;
}
