import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { InventoryService } from './inventory.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/strategy/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.VENDOR)
  @Post()
  @ApiOperation({ summary: 'Add inventory for a vendor and product variant' })
  @ApiBody({ type: CreateInventoryDto })
  @ApiResponse({ status: 201, description: 'Inventory created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() dto: CreateInventoryDto, @CurrentUser() user) {
    return this.inventoryService.addInventory(dto, user.userId as number);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.VENDOR)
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
  updateStock(
    @Param('id') id: string,
    @Body() dto: UpdateInventoryDto,
    @CurrentUser() user,
  ) {
    return this.inventoryService.updateStock(id, dto, user.userId as number);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.VENDOR)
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
  getVendorInventory(@Param('vendorId') vendorId: number) {
    return this.inventoryService.getVendorInventory(vendorId);
  }
}
