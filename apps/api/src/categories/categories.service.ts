import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      select: { code: true },
      orderBy: { code: 'asc' },
    });
  }

  async findSubcategories(categoryCode: string) {
    const code = categoryCode.trim().toUpperCase();
    const category = await this.prisma.category.findUnique({
      where: { code },
      select: {
        subcategories: {
          select: { code: true, categoryCode: true },
          orderBy: { code: 'asc' },
        },
      },
    });
    if (!category) throw new NotFoundException('La categoría no existe.');
    return category.subcategories;
  }
}
