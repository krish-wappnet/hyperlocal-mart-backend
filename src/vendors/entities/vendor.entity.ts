import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Inventory } from '../../inventory/entities/inventory.entity';
import { Order } from '../../orders/entities/order.entity';
import { VendorStatus } from '../../common/enums/vendor-status.enum';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Vendor {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ example: 'John Doe' })
  @Column()
  name!: string;

  @ApiProperty({ example: 23.0225 })
  @Column('float')
  latitude!: number;

  @ApiProperty({ example: 72.0225 })
  @Column('float')
  longitude!: number;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive!: boolean;

  @ApiProperty({ enum: VendorStatus, example: VendorStatus.ACTIVE })
  @Column({
    type: 'int',
    default: VendorStatus.ACTIVE,
  })
  status!: VendorStatus;

  @ApiProperty({ type: () => [Inventory] })
  @OneToMany(() => Inventory, (inventory) => inventory.vendor)
  inventory!: Inventory[];

  @ApiProperty({ type: () => [Order] })
  @OneToMany(() => Order, (order) => order.vendor)
  orders!: Order[];
}
