import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const trimUpper = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

/** Cuerpo de `POST` y `PATCH /products`: ambos exigen los tres códigos. */
export class ProductInputDto {
  @Transform(trim)
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  @Matches(/^\d{12}$/, { message: 'upcCode debe tener exactamente 12 dígitos' })
  upcCode: string;

  @Transform(trim)
  @IsOptional()
  @IsString({ message: 'upcDescription debe ser texto' })
  upcDescription?: string;

  @Transform(trimUpper)
  @IsString({ message: 'categoryCode es obligatorio' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode: string;

  @Transform(trimUpper)
  @IsString({ message: 'subCategoryCode es obligatorio' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode: string;

  @IsOptional()
  @IsString({ message: 'token debe ser texto' })
  token?: string;

  /** Auditoría que envía el Front (HU-02 #7); se acepta, pero el servidor asigna la definitiva (D10). */
  @IsOptional()
  @IsString({ message: 'dateAdded debe ser texto' })
  dateAdded?: string;

  @IsOptional()
  @IsString({ message: 'addedBy debe ser texto' })
  addedBy?: string;

  @IsOptional()
  @IsString({ message: 'updatedDate debe ser texto' })
  updatedDate?: string;

  @IsOptional()
  @IsString({ message: 'modifiedBy debe ser texto' })
  modifiedBy?: string;
}
