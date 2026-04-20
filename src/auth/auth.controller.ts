import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 201, description: 'User Logged in successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async login(@Body() logindto: LoginDto) {
    return this.authService.login(logindto.email, logindto.password);
  }
}
