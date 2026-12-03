import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { ProductInputDto } from './dto/product-input.dto';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll() {
    return this.products.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number) {
    return this.products.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(@Body() input: ProductInputDto, @CurrentUser() user: AuthUser) {
    return this.products.create(input, user);
  }

  @Patch(':id')
  @Roles('admin')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() input: ProductInputDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.products.update(id, input, user);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(204)
  async remove(@Param('id', ParseIdPipe) id: number) {
    await this.products.remove(id);
  }
}
