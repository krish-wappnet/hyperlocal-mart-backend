import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class UpdateInventoryDto {
  @ApiProperty({
    example: 150,
    description: 'Updated stock quantity',
  })
  @IsNumber()
  stockQuantity!: number;
}
