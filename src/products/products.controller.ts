import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateProductDto } from './dto/create-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { ProductsService } from './products.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() dto: CreateProductDto) {
    return this.productService.createProduct(dto);
  }

  @Post(':id/variants')
  @ApiOperation({ summary: 'Add a variant to a product' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Product ID (UUID)',
    example: 'b3f9c7c2-1234-4c56-8b1a-abcdef123456',
  })
  @ApiBody({ type: CreateVariantDto })
  @ApiResponse({ status: 201, description: 'Variant added successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  addVariant(@Param('id') id: string, @Body() dto: CreateVariantDto) {
    return this.productService.addVariant(id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with variants' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'List of products returned' })
  getAll(@Query() paginationDto: PaginationDto) {
    return this.productService.getProducts(paginationDto);
  }
}
