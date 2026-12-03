import { Controller, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginQueryDto } from './dto/login-query.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('login')
  login(@Query() { username, password }: LoginQueryDto) {
    return this.auth.login(username, password);
  }
}
