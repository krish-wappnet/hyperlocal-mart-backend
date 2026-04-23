import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from './users.entity';

@Entity()
export class Otp {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  code!: string;

  @Column()
  expiresAt!: Date;

  @Column({ default: false })
  isUsed!: boolean;

  @Column()
  type!: 'VERIFY' | 'RESET';

  @ManyToOne(() => User, (user) => user.otps, {
    onDelete: 'CASCADE',
  })
  user!: User;
}
