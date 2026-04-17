import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductVariant } from './entities/variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(ProductVariant)
    private variantRepo: Repository<ProductVariant>,
  ) {}

  async createProduct(dto: CreateProductDto) {
    const product = this.productRepo.create(dto);
    return this.productRepo.save(product);
  }

  async addVariant(productId: string, dto: CreateVariantDto) {
    const product = await this.productRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const existingSku = await this.variantRepo.findOne({
      where: { sku: dto.sku },
    });

    if (existingSku) {
      throw new BadRequestException('SKU already exists');
    }

    const variant = this.variantRepo.create({
      ...dto,
      product,
    });

    return this.variantRepo.save(variant);
  }

  async getProducts(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;
    const [data, total] = await this.productRepo.findAndCount({
      relations: ['variants'],
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total };
  }
}
