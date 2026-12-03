import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user';
import { PrismaService } from '../database/prisma.service';
import type { ProductInputDto } from './dto/product-input.dto';
import { toProductResponse } from './product.response';

const withSubcategory = { subcategory: true } as const;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const products = await this.prisma.product.findMany({
      include: withSubcategory,
      orderBy: { id: 'asc' },
    });
    return products.map(toProductResponse);
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: withSubcategory,
    });
    if (!product) throw new NotFoundException('El producto no existe.');
    return toProductResponse(product);
  }

  async create(input: ProductInputDto, user: AuthUser) {
    await this.assertClassification(input);
    const now = new Date();
    const product = await this.prisma.product.create({
      data: {
        ...this.fields(input),
        dateAdded: now,
        updatedDate: now,
        addedBy: user.username,
        modifiedBy: user.username,
      },
      include: withSubcategory,
    });
    return toProductResponse(product);
  }

  async update(id: number, input: ProductInputDto, user: AuthUser) {
    await this.findOne(id);
    await this.assertClassification(input);
    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...this.fields(input),
        updatedDate: new Date(),
        modifiedBy: user.username,
      },
      include: withSubcategory,
    });
    return toProductResponse(product);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.product.delete({ where: { id } });
  }

  private fields(input: ProductInputDto) {
    return {
      upcCode: input.upcCode,
      upcDescription: input.upcDescription ?? '',
      subcategoryCode: input.subCategoryCode,
    };
  }

  private async assertClassification(input: ProductInputDto) {
    const [category, subcategory] = await Promise.all([
      this.prisma.category.findUnique({ where: { code: input.categoryCode } }),
      this.prisma.subcategory.findUnique({
        where: { code: input.subCategoryCode },
      }),
    ]);
    const errors: string[] = [];
    if (!category) errors.push('categoryCode no existe');
    if (!subcategory) errors.push('subCategoryCode no existe');
    if (category && subcategory && subcategory.categoryCode !== category.code) {
      errors.push('subCategoryCode no pertenece a categoryCode');
    }
    if (errors.length) throw new BadRequestException(errors);
  }
}
