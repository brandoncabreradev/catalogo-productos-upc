import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readCatalog } from './catalog-csv';

const source = readFileSync(resolve(__dirname, '../../../data/productos.csv'));

describe('CSV de productos', () => {
  it('conserva byte por byte las 120 filas del archivo', () => {
    const rows = readCatalog(source);
    expect(rows).toHaveLength(120);
    expect(Buffer.from(rows.map((row) => row.rawData).join(''))).toEqual(
      source.subarray(source.indexOf(10) + 1),
    );
    expect(
      rows.find((row) => row.rawData.startsWith('109,'))?.product
        ?.upcDescription,
    ).toBe('Galletas de Avena, Pasas y Miel 300g');
    expect(
      rows.find((row) => row.rawData.startsWith('110,'))?.product
        ?.upcDescription,
    ).toBe('Agua "Premium" Alcalina 600ml');
  });

  it('conserva registros con descripciones multilínea y delimitadores CRLF', () => {
    const header = source.subarray(0, source.indexOf(10)).toString().trimEnd();
    const quoted =
      '1,"Descripción, con\r\nsalto",010433218194,BEB,BEB-AGU,2026-01-01T00:00:00Z,2026-01-01T00:00:00Z,autor,autor';
    const next =
      '2,Otra descripción,795106933306,BEB,BEB-AGU,2026-01-01T00:00:00Z,2026-01-01T00:00:00Z,autor,autor';
    const rows = readCatalog(Buffer.from(`${header}\r\n${quoted}\r\n${next}`));
    expect(
      rows.map(({ sourceLine, rawData }) => ({ sourceLine, rawData })),
    ).toEqual([
      { sourceLine: 2, rawData: quoted + '\r\n' },
      { sourceLine: 4, rawData: next },
    ]);
    expect(rows[0].product?.upcDescription).toBe('Descripción, con\r\nsalto');
  });

  it('corrige únicamente las variantes que se pueden interpretar', () => {
    const rows = readCatalog(source);
    const find = (id: number) =>
      rows.find((row) => row.rawData.startsWith(`${id},`));

    expect(find(102)?.product?.upcCode).toBe('010433218194');
    expect(find(107)?.product?.upcCode).toBe('863794026546');
    expect(find(108)?.product?.subCategoryCode).toBe('LAC-YOG');
    expect(find(112)?.product?.categoryCode).toBe('LAC');
    expect(find(113)?.product?.categoryCode).toBe('LIM');
    expect(find(118)?.product?.upcDescription).toBe(
      'Cereal Maíz Azucarado 500g, Pack 2',
    );
    for (const id of [103, 104, 105, 111, 114, 115, 116, 117]) {
      expect(find(id)?.product).toBeUndefined();
      expect(find(id)?.reason).toBeTruthy();
    }
  });
});
