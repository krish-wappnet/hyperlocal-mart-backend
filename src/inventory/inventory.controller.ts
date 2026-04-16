import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { InventoryService } from './inventory.service';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @ApiOperation({ summary: 'Add inventory for a vendor and product variant' })
  @ApiBody({ type: CreateInventoryDto })
  @ApiResponse({ status: 201, description: 'Inventory created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() dto: CreateInventoryDto) {
    return this.inventoryService.addInventory(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update stock quantity for inventory item' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Inventory ID (UUID)',
    example: 'b3f9c7c2-1234-4c56-8b1a-abcdef123456',
  })
  @ApiBody({ type: UpdateInventoryDto })
  @ApiResponse({ status: 200, description: 'Stock updated successfully' })
  @ApiResponse({ status: 404, description: 'Inventory not found' })
  updateStock(@Param('id') id: string, @Body() dto: UpdateInventoryDto) {
    return this.inventoryService.updateStock(id, dto);
  }

  @Get('vendor/:vendorId')
  @ApiOperation({ summary: 'Get inventory for a specific vendor' })
  @ApiParam({
    name: 'vendorId',
    type: String,
    description: 'Vendor ID (UUID)',
    example: 'd2f8c1a2-5678-4a12-9abc-abcdef654321',
  })
  @ApiResponse({
    status: 200,
    description: 'Vendor inventory fetched successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Vendor not found or no inventory',
  })
  getVendorInventory(@Param('vendorId') vendorId: string) {
    return this.inventoryService.getVendorInventory(vendorId);
  }
}
