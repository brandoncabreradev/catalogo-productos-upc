export type ProductInput = {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
};

export type Product = ProductInput & {
  id: number;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type Category = { code: string; name: string | null };
export type Subcategory = { code: string; categoryCode: string };
export type CategoryOption = Category & { subcategories: Subcategory[] };
export type ActionState = { message?: string; field?: keyof ProductInput };
