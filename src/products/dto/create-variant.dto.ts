import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateVariantDto {
  @ApiProperty({
    example: 'XL',
    description: 'Size of the product variant',
  })
  @IsString()
  @IsNotEmpty()
  size!: string;

  @ApiProperty({
    example: 'Black',
    description: 'Color of the product variant',
  })
  @IsString()
  @IsNotEmpty()
  color!: string;

  @ApiProperty({
    example: 'SKU12345',
    description: 'Stock Keeping Unit identifier',
  })
  @IsString()
  @IsNotEmpty()
  sku!: string;
}
