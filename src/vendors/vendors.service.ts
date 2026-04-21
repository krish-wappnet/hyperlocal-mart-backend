import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Vendor } from './entities/vendor.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepo: Repository<Vendor>,
  ) {}

  async createVendor(dto: CreateVendorDto, userId: number) {
    try {
      const vendor = this.vendorRepo.create({
        ...dto,
        owner: { id: userId },
      });

      return this.vendorRepo.save(vendor);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new InternalServerErrorException('Failed to create vendor');
    }
  }

  async getAllVendors(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;

    const [data, total] = await this.vendorRepo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total };
  }

  async getVendorById(id: string, userId: number) {
    const vendor = await this.vendorRepo.findOne({
      where: { id, owner: { id: userId } },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth radius in KM

    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  private toRad(value: number) {
    return (value * Math.PI) / 180;
  }

  async findNearbyVendors(
    userLat: number,
    userLng: number,
    radiusKm: number = 5,
  ) {
    const vendors = await this.vendorRepo.find({
      where: { isActive: true },
    });

    const nearby = vendors
      .map((vendor) => {
        const distance = this.calculateDistance(
          userLat,
          userLng,
          vendor.latitude,
          vendor.longitude,
        );

        return {
          ...vendor,
          distance, // attach distance
        };
      })
      .filter((vendor) => vendor.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);

    return nearby;
  }
}
