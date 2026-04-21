import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AddressService } from './address.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/strategy/jwt.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateAddressDto } from './dto/create-address.dto';

@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateAddressDto, @CurrentUser() user) {
    return this.addressService.create(dto, user.userId as number);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  getMyAddresses(@CurrentUser() user) {
    return this.addressService.getUserAddresses(user.userId as number);
  }
}
