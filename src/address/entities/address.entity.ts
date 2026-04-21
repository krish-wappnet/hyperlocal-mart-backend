import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '../../users/entities/users.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Address {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ example: 'Home' })
  @Column()
  label!: string; // Home, Work

  @ApiProperty({ example: '123 Main St' })
  @Column()
  addressLine!: string;

  @ApiProperty({ example: 23.0225 })
  @Column('float')
  latitude!: number;

  @ApiProperty({ example: 72.5714 })
  @Column('float')
  longitude!: number;

  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, (user) => user.addresses)
  user!: User;
}
