import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsUUID } from 'class-validator';

export class CreateInventoryDto {
  @ApiProperty({
    example: 'd2f8c1a2-5678-4a12-9abc-abcdef654321',
    description: 'Vendor ID',
  })
  @IsUUID()
  vendorId!: string;

  @ApiProperty({
    example: 'a1b2c3d4-1111-2222-3333-abcdef123456',
    description: 'Product Variant ID',
  })
  @IsUUID()
  variantId!: string;

  @ApiProperty({
    example: 100,
    description: 'Available stock quantity',
  })
  @IsNumber()
  stockQuantity!: number;

  @ApiProperty({
    example: 499.99,
    description: 'Price per unit',
  })
  @IsNumber()
  price!: number;
}
