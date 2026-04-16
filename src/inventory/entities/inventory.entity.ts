import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { ProductVariant } from '../../products/entities/variant.entity';
import { Vendor } from '../../vendors/entities/vendor.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Inventory {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ type: () => Vendor })
  @ManyToOne(() => Vendor, (vendor) => vendor.inventory, {
    onDelete: 'CASCADE',
  })
  vendor!: Vendor;

  @ApiProperty({ type: () => ProductVariant })
  @ManyToOne(() => ProductVariant, (variant) => variant.inventory, {
    onDelete: 'CASCADE',
  })
  variant!: ProductVariant;

  @ApiProperty({ example: 100 })
  @Column()
  stockQuantity!: number;

  @ApiProperty({ example: 499.99 })
  @Column('decimal')
  price!: number;
}
