import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/users.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dtos/create-users.dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dtos/update-user.dto';
import { Otp } from './entities/otp.entity';
import { VerifyOtpDto } from './dtos/verify-otp.dto';
import { EmailService } from '../common/services/email.service';
import { RequestResetDto } from './dtos/reset.dto';
import { VerifyResetOtpDto } from './dtos/verify-reset-otp.dto';
import { JwtService } from '@nestjs/jwt';
import { ResetPasswordDto } from './dtos/reset-password.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(Otp)
    private otpRepo: Repository<Otp>,

    private emailService: EmailService,

    private jwtService: JwtService,
  ) {}

  private readonly logger = new Logger(UsersService.name);

  async verifyOtp(dto: VerifyOtpDto) {
    const otpRecord = await this.otpRepo.findOne({
      where: {
        code: dto.otp,
        type: 'VERIFY',
        isUsed: false,
        user: { email: dto.email },
      },
      relations: ['user'],
    });

    if (!otpRecord) {
      throw new BadRequestException('Invalid OTP');
    }

    if (otpRecord.expiresAt < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    otpRecord.isUsed = true;
    otpRecord.user.isVerified = true;

    await this.otpRepo.save(otpRecord);
    await this.userRepo.save(otpRecord.user);

    return {
      message: 'User verified successfully',
    };
  }

  async resendOtp(email: string) {
    const user = await this.userRepo.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isVerified) {
      throw new BadRequestException('User already verified');
    }

    await this.otpRepo.update(
      {
        user: { id: user.id },
        type: 'VERIFY',
        isUsed: false,
      },
      { isUsed: true },
    );

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const otp = this.otpRepo.create({
      code: otpCode,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      type: 'VERIFY',
      user,
    });

    await this.otpRepo.save(otp);

    await this.emailService.sendOtpEmail(email, otpCode);

    return {
      message: 'OTP resent successfully',
    };
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.userRepo.findOne({
      where: { email: createUserDto.email },
    });

    if (existing) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.userRepo.create({
      ...createUserDto,
      password: hashedPassword,
      isVerified: false,
    });

    const savedUser = await this.userRepo.save(user);

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const otp = this.otpRepo.create({
      code: otpCode,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      type: 'VERIFY',
      user: savedUser,
    });

    await this.otpRepo.save(otp);

    await this.emailService.sendOtpEmail(savedUser.email, otpCode);

    return savedUser;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email },
      select: [
        'id',
        'email',
        'password',
        'role',
        'isVerified',
        'failedLoginAttempts',
        'lockUntil',
      ],
    });
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepo.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'role',
        'phone',
        'isActive',
        'isVerified',
        'refreshToken',
        'role',
      ],
    });
  }

  async updateUser(
    id: number,
    updateData: UpdateUserDto,
    currentUserId: number,
  ): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });

    if (id !== currentUserId) {
      throw new ForbiddenException('You cannot update another user');
    }
    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, updateData);
    return this.userRepo.save(user);
  }

  async requestPasswordReset(dto: RequestResetDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (!user) {
      return { message: 'If the email exists, OTP has been sent' };
    }

    // invalidate old RESET OTPs
    await this.otpRepo.update(
      { user: { id: user.id }, type: 'RESET', isUsed: false },
      { isUsed: true },
    );

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const otp = this.otpRepo.create({
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      type: 'RESET',
      user,
    });

    await this.otpRepo.save(otp);

    await this.emailService.sendOtpEmail(user.email, code);

    return { message: 'If the email exists, OTP has been sent' };
  }

  async verifyResetOtp(dto: VerifyResetOtpDto) {
    const otpRecord = await this.otpRepo.findOne({
      where: {
        code: dto.otp,
        type: 'RESET',
        isUsed: false,
        user: { email: dto.email },
      },
      relations: ['user'],
    });

    if (!otpRecord) {
      throw new BadRequestException('Invalid OTP');
    }

    if (otpRecord.expiresAt < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    otpRecord.isUsed = true;
    await this.otpRepo.save(otpRecord);

    const token = this.jwtService.sign(
      { sub: otpRecord.user.id, type: 'RESET' },
      { expiresIn: '10m' },
    );

    return { token };
  }

  async resetPassword(dto: ResetPasswordDto) {
    let payload: any;

    try {
      payload = this.jwtService.verify(dto.token);
    } catch {
      throw new BadRequestException('Invalid or expired token');
    }

    if (payload.type !== 'RESET') {
      throw new BadRequestException('Invalid token type');
    }

    const user = await this.userRepo.findOne({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.password = await bcrypt.hash(dto.newPassword, 10);

    await this.userRepo.save(user);

    return { message: 'Password reset successful' };
  }

  async updateRefreshToken(userId: number, refreshToken: string) {
    await this.userRepo.update(userId, {
      refreshToken,
    });
  }

  async updateLoginMeta(user: User): Promise<User> {
    return this.userRepo.save(user);
  }

  async incrementFailedAttempts(userId: number): Promise<User> {
    await this.userRepo.increment({ id: userId }, 'failedLoginAttempts', 1);

    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.failedLoginAttempts = 0;
      await this.userRepo.save(user);
    }

    return user;
  }
}
