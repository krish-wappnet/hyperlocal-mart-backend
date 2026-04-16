import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @ApiProperty({
    example: 'a1b2c3d4-1111-2222-3333-abcdef123456',
    description: 'Product Variant ID',
  })
  @IsUUID()
  variantId!: string;

  @ApiProperty({
    example: 'd2f8c1a2-5678-4a12-9abc-abcdef654321',
    description: 'Vendor ID associated with this item',
  })
  @IsUUID()
  vendorId!: string;

  @ApiProperty({
    example: 'inv-123e4567-e89b-12d3-a456-426614174000',
    description: 'Inventory ID for the selected variant',
  })
  @IsUUID()
  inventoryId!: string;

  @ApiProperty({
    example: 2,
    description: 'Quantity of this item in the order',
  })
  @IsNumber()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity!: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: 'd2f8c1a2-5678-4a12-9abc-abcdef654321',
    description: 'Vendor ID for the order',
  })
  @IsUUID()
  vendorId!: string;

  @ApiProperty({
    type: () => [CreateOrderItemDto],
    description: 'List of items included in the order',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
