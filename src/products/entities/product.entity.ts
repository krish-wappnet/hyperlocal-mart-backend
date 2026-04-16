import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ProductVariant } from './variant.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ProductCategory } from '../../common/enums/product-category.enum';

@Entity()
export class Product {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ example: 'T-Shirt' })
  @Column()
  name!: string;

  @ApiProperty({ example: ProductCategory.TSHIRT })
  @Column({
    type: 'int',
    default: ProductCategory.TSHIRT,
  })
  category!: ProductCategory;

  @ApiProperty({ example: 'Nike', required: false })
  @Column({ nullable: true })
  brand!: string;

  @ApiProperty({ type: () => [ProductVariant] })
  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants!: ProductVariant[];
}
