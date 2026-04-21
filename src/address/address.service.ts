import { Injectable } from '@nestjs/common';
import { Address } from './entities/address.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(Address)
    private addressRepo: Repository<Address>,
  ) {}

  async create(dto: CreateAddressDto, userId: number) {
    const address = this.addressRepo.create({
      ...dto,
      user: { id: userId },
    });

    return this.addressRepo.save(address);
  }

  async getUserAddresses(userId: number) {
    return this.addressRepo.find({
      where: { user: { id: userId } },
    });
  }
}
