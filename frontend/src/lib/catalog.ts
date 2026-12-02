import { notFound } from "next/navigation";
import { readCatalog } from "./api";
import type {
  Category,
  CategoryOption,
  Product,
  ProductPage,
  Subcategory,
} from "./catalog-types";

export const catalog = {
  products(
    token: string,
    {
      page,
      pageSize,
      search,
    }: Pick<ProductPage, "page" | "pageSize"> & { search: string },
  ) {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (search) params.set("search", search);
    return readCatalog<ProductPage>(`/products/paginated?${params}`, token);
  },
  product(id: string, token: string) {
    if (!/^[0-9]+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647)
      notFound();
    return readCatalog<Product>(`/products/${id}`, token);
  },
  async options(token: string): Promise<CategoryOption[]> {
    const categories = await readCatalog<Category[]>("/categories", token);
    return Promise.all(
      categories.map(async (category) => ({
        ...category,
        subcategories: await readCatalog<Subcategory[]>(
          `/categories/${encodeURIComponent(category.code)}/subcategories`,
          token,
        ),
      })),
    );
  },
};

const dateFormat = new Intl.DateTimeFormat("es-GT", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});
export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
