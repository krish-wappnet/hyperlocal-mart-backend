import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';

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
}
