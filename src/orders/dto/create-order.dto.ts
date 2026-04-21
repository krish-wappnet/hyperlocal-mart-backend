import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsUUID,
  ValidateNested,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @ApiProperty({ example: 'variant-uuid' })
  @IsUUID()
  variantId!: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(1)
  quantity!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'vendor-uuid' })
  @IsUUID()
  vendorId!: string;

  @ApiProperty({ example: 'address-uuid' })
  @IsUUID()
  addressId!: string; // 🔥 NEW

  @ApiProperty({ type: () => [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
