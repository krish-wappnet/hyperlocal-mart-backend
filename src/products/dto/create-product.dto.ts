import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';
import { ProductCategory } from '../../common/enums/product-category.enum';

export class CreateProductDto {
  @ApiProperty({
    example: 'T-Shirt',
    description: 'Name of the product',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: ProductCategory.TSHIRT,
    description: 'Category of the product',
  })
  @IsEnum(ProductCategory)
  category!: ProductCategory;

  @ApiProperty({
    example: 'Nike',
    description: 'Brand of the product',
    required: false,
  })
  @IsString()
  @IsOptional()
  brand?: string;
}
