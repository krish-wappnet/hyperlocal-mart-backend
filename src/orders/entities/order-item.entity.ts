import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { ProductVariant } from '../../products/entities/variant.entity';
import { Order } from './order.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class OrderItem {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ type: () => Order })
  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  order!: Order;

  @ApiProperty({ type: () => ProductVariant })
  @ManyToOne(() => ProductVariant, (variant) => variant.orderItems)
  variant!: ProductVariant;

  @ApiProperty({ example: 1 })
  @Column()
  quantity!: number;

  @ApiProperty({ example: 499.99 })
  @Column('decimal')
  price!: number;
}
