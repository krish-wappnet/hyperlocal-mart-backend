import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/users.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dtos/create-users.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  private readonly logger = new Logger(UsersService.name);

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const existing = await this.userRepo.findOne({
        where: { email: createUserDto.email },
      });

      if (existing) {
        throw new BadRequestException('Email already exists');
      }
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(
        createUserDto.password,
        saltRounds,
      );

      createUserDto.password = hashedPassword;
      const user = this.userRepo.create(createUserDto);
      return this.userRepo.save(user);
    } catch (error) {
      this.logger.error(
        `Failed to add inventory: `,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email },
      select: ['id', 'email', 'password', 'role'],
    });
  }
}
