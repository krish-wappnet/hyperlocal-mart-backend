import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { Order } from '../../orders/entities/order.entity';
import { Vendor } from '../../vendors/entities/vendor.entity';
import { Address } from '../../address/entities/address.entity';
import { Otp } from './otp.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ example: 'John Doe' })
  @Column()
  name!: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @Column({ unique: true })
  email!: string;

  @ApiProperty({ example: 'hashed_password' })
  @Column({ select: false })
  password!: string;

  @ApiProperty({ example: UserRole.CUSTOMER })
  @Column()
  role!: UserRole;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z' })
  @UpdateDateColumn()
  updatedAt!: Date;

  @ApiProperty({ type: () => [Order] })
  @OneToMany(() => Order, (order) => order.user)
  orders!: Order[];

  @ApiProperty({ type: () => [Vendor] })
  @OneToMany(() => Vendor, (vendor) => vendor.owner)
  vendors!: Vendor[];

  @ApiProperty({ type: () => [Address] })
  @OneToMany(() => Address, (address) => address.user)
  addresses!: Address[];

  @ApiProperty({ nullable: true, example: '+1234567890' })
  @Column({ nullable: true })
  phone!: string;

  @ApiProperty({ nullable: true, example: true })
  @Column({ nullable: true, default: true })
  isActive!: boolean;

  @Column({ nullable: true, default: false })
  isVerified!: boolean;

  @OneToMany(() => Otp, (otp) => otp.user)
  otps!: Otp[];

  @Column({ nullable: true })
  refreshToken!: string;

  @Column({ default: 0 })
  failedLoginAttempts!: number;

  @Column({ type: 'timestamp', nullable: true })
  lockUntil!: Date | null;
}
