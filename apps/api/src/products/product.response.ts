import { toIsoSeconds } from '../common/date';
import type { Product, Subcategory } from '../generated/prisma/client';

export type ProductWithSubcategory = Product & { subcategory: Subcategory };

/** Producto en el JSON del contrato. */
export function toProductResponse(product: ProductWithSubcategory) {
  return {
    id: product.id,
    upcCode: product.upcCode,
    upcDescription: product.upcDescription,
    categoryCode: product.subcategory.categoryCode,
    subCategoryCode: product.subcategoryCode,
    dateAdded: toIsoSeconds(product.dateAdded),
    updatedDate: toIsoSeconds(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}
