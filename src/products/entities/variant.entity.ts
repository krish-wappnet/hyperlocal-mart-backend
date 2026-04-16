import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
} from 'typeorm';
import { Product } from './product.entity';
import { Inventory } from '../../inventory/entities/inventory.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class ProductVariant {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ type: () => Product })
  @ManyToOne(() => Product, (product) => product.variants, {
    onDelete: 'CASCADE',
  })
  product!: Product;

  @ApiProperty({ example: 'M' })
  @Column()
  size!: string;

  @ApiProperty({ example: 'Black' })
  @Column()
  color!: string;

  @ApiProperty({ example: 'SKU12345' })
  @Column({ unique: true })
  sku!: string;

  @ApiProperty({ type: () => [Inventory] })
  @OneToMany(() => Inventory, (inventory) => inventory.variant)
  inventory!: Inventory[];

  @ApiProperty({ type: () => [OrderItem] })
  @OneToMany(() => OrderItem, (item) => item.variant)
  orderItems!: OrderItem[];
}
