import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateVendorDto {
  @ApiProperty({
    example: 'Vendor A',
    description: 'Name of the vendor',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 23.0225,
    description: 'Latitude of vendor location',
  })
  @IsNumber()
  latitude!: number;

  @ApiProperty({
    example: 72.5714,
    description: 'Longitude of vendor location',
  })
  @IsNumber()
  longitude!: number;
}
