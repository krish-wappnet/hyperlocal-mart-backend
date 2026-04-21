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
}
