import { validate } from 'class-validator';
import { ProductInputDto } from './product-input.dto';

const validProduct = {
  upcCode: '010433218194',
  upcDescription: 'Agua mineral',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

describe('ProductInputDto', () => {
  it('accepts a 12-digit UPC with a leading zero', async () => {
    const input = Object.assign(new ProductInputDto(), validProduct);
    expect(await validate(input)).toEqual([]);
  });

  it.each(Object.keys(validProduct))('requires %s', async (field) => {
    const input = Object.assign(new ProductInputDto(), validProduct, {
      [field]: undefined,
    });
    expect((await validate(input)).map((error) => error.property)).toEqual([
      field,
    ]);
  });

  it.each(['10433218194', '0010433218194', '32871O122691', '010433218194 '])(
    'rejects the invalid UPC "%s"',
    async (upcCode) => {
      const input = Object.assign(new ProductInputDto(), validProduct, {
        upcCode,
      });
      expect((await validate(input)).map((error) => error.property)).toEqual([
        'upcCode',
      ]);
    },
  );
});
