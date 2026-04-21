import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { VendorsService } from './vendors.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/strategy/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Vendors')
@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VENDOR)
  @Post()
  @ApiOperation({ summary: 'Create a new vendor' })
  @ApiBody({ type: CreateVendorDto })
  @ApiResponse({ status: 201, description: 'Vendor created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() dto: CreateVendorDto, @CurrentUser() user) {
    return this.vendorsService.createVendor(dto, user.userId as number);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VENDOR)
  @Get()
  @ApiOperation({ summary: 'Get all vendors' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'List of vendors returned' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.vendorsService.getAllVendors(paginationDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Get vendor by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Vendor ID (UUID)',
    example: 'b3f9c7c2-1234-4c56-8b1a-abcdef123456',
  })
  @ApiResponse({ status: 200, description: 'Vendor found' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  findOne(@Param('id') id: string, @CurrentUser() user) {
    return this.vendorsService.getVendorById(id, user.userId as number);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('nearby')
  @ApiOperation({ summary: 'Find nearby vendors based on location' })
  @ApiQuery({
    name: 'lat',
    type: Number,
    required: true,
    example: 23.0225,
    description: 'Latitude of user location',
  })
  @ApiQuery({
    name: 'lng',
    type: Number,
    required: true,
    example: 72.5714,
    description: 'Longitude of user location',
  })
  @ApiQuery({
    name: 'radius',
    type: Number,
    required: false,
    example: 5,
    description: 'Search radius in kilometers (default: 5km)',
  })
  @ApiResponse({
    status: 200,
    description: 'Nearby vendors fetched successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters',
  })
  findNearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius: number,
  ) {
    return this.vendorsService.findNearbyVendors(
      Number(lat),
      Number(lng),
      Number(radius) || 5,
    );
  }
}
