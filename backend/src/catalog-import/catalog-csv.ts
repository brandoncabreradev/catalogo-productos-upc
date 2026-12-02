import { parse } from 'csv-parse/sync';

const header = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
];

const upcPattern = /^[0-9]{12}$/;
const categoryPattern = /^[A-Z0-9]+$/;
const subcategoryPattern = /^[A-Z0-9]+(?:-[A-Z0-9]+)+$/;

type CsvRecord = { record: string[]; info: { bytes: number } };

export interface CatalogProduct {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
}

export interface CatalogRow {
  rowNumber: number;
  sourceLine: number;
  rawData: string;
  signature: string;
  upcCode?: string;
  product?: CatalogProduct;
  reason: string | null;
}

function utcDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return;
  const parsed = new Date(value);
  if (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString() === value.replace(/Z$/, '.000Z')
  ) {
    return parsed;
  }
}

export function readCatalog(bytes: Buffer): CatalogRow[] {
  const source = Buffer.from(
    new TextDecoder('utf-8', { fatal: true }).decode(bytes),
  );
  const [first, ...records] = parse(source, {
    info: true,
    relax_column_count: true,
  }) as unknown as CsvRecord[];

  if (JSON.stringify(first?.record) !== JSON.stringify(header)) {
    throw new Error(
      'El encabezado del CSV no coincide con el formato esperado.',
    );
  }
  if (records.length === 0) throw new Error('El CSV no contiene registros.');

  // Use byte offsets to retain the original quoting and record delimiters.
  let previousOffset = first.info.bytes;
  let sourceLine = 2;
  const candidates = records.map(({ record, info }, index) => {
    const rawData = source.toString('utf8', previousOffset, info.bytes);
    previousOffset = info.bytes;
    const row: CatalogRow = {
      rowNumber: index + 1,
      sourceLine,
      rawData,
      signature: JSON.stringify(record),
      reason: null,
    };
    sourceLine += (rawData.match(/\r\n|\n|\r/g) ?? []).length;
    const recovered = record.length === header.length + 1;
    const fields = recovered
      ? [record[0], record.slice(1, 3).join(','), ...record.slice(3)]
      : record;

    if (fields.length !== header.length) {
      row.reason = 'Cantidad de columnas incorrecta.';
      return { row };
    }

    const [
      id,
      upcDescription,
      upc,
      category,
      subcategory,
      added,
      updated,
      addedBy,
      modifiedBy,
    ] = fields;
    const upcCode = upc.trim();
    const categoryCode = category.toUpperCase();
    const subCategoryCode = subcategory.toUpperCase();
    const dateAdded = utcDate(added);
    const updatedDate = utcDate(updated);
    const validCategory = categoryPattern.test(categoryCode);
    const validSubcategory = subcategoryPattern.test(subCategoryCode);

    if (
      recovered &&
      (!row.rawData.startsWith(`${id},${upcDescription},${upc},`) ||
        !/^[0-9]+$/.test(id) ||
        !upcPattern.test(upc) ||
        !validCategory ||
        !validSubcategory ||
        !dateAdded ||
        !updatedDate ||
        updatedDate < dateAdded ||
        !addedBy.trim() ||
        !modifiedBy.trim())
    ) {
      row.reason =
        'Cantidad de columnas incorrecta sin recuperación inequívoca.';
      return { row };
    }

    if (upcPattern.test(upcCode)) row.upcCode = upcCode;
    const notes: string[] = [];
    if (recovered) notes.push('Coma sin escapar recuperada en la descripción.');
    if (upcCode !== upc) notes.push('Espacios externos del UPC eliminados.');
    if (categoryCode !== category || subCategoryCode !== subcategory) {
      notes.push('Códigos de clasificación convertidos a mayúsculas.');
    }
    const errors: string[] = [];
    if (!/^[0-9]+$/.test(id)) errors.push('Id de origen inválido.');
    if (!row.upcCode) errors.push('UPC distinto de 12 dígitos ASCII.');
    if (!upcDescription.trim()) errors.push('Descripción vacía.');
    if (!validSubcategory) errors.push('Subcategoría ausente o inválida.');
    if (category && !validCategory) errors.push('Categoría inválida.');
    if (!dateAdded || !updatedDate)
      errors.push('Fecha inválida o sin formato UTC.');
    if (dateAdded && updatedDate && updatedDate < dateAdded) {
      errors.push('Fecha de modificación anterior al alta.');
    }
    if (!addedBy.trim() || !modifiedBy.trim())
      errors.push('Autor de auditoría ausente.');
    row.reason = [...notes, ...errors].join(' ') || null;

    const classification =
      validCategory &&
      validSubcategory &&
      subCategoryCode.startsWith(`${categoryCode}-`)
        ? { categoryCode, subCategoryCode }
        : undefined;

    const product =
      errors.length === 0 && row.upcCode && dateAdded && updatedDate
        ? {
            upcCode,
            upcDescription,
            categoryCode,
            subCategoryCode,
            dateAdded,
            updatedDate,
            addedBy,
            modifiedBy,
          }
        : undefined;
    return { row, product, classification };
  });

  const categoriesBySubcategory = new Map<string, Set<string>>();
  for (const { classification } of candidates) {
    if (!classification) continue;
    const { categoryCode, subCategoryCode } = classification;
    const categories =
      categoriesBySubcategory.get(subCategoryCode) ?? new Set<string>();
    categories.add(categoryCode);
    categoriesBySubcategory.set(subCategoryCode, categories);
  }

  for (const { row, product } of candidates) {
    if (!product) continue;
    const categories = categoriesBySubcategory.get(product.subCategoryCode);
    if (categories?.size !== 1) {
      row.reason = [row.reason, 'Clasificación sin una categoría inequívoca.']
        .filter(Boolean)
        .join(' ');
      continue;
    }
    const [categoryCode] = categories;
    if (categoryCode !== product.categoryCode) {
      row.reason = [
        row.reason,
        `Categoría determinada por la subcategoría: ${categoryCode}.`,
      ]
        .filter(Boolean)
        .join(' ');
    }
    row.product = { ...product, categoryCode };
  }
  return candidates.map(({ row }) => row);
}
