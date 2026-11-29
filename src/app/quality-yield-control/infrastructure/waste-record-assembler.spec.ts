import { WasteRecordAssembler } from './waste-record-assembler';

const resource = {
  id: 1,
  productionRecordId: 2,
  quantityValue: 0,
  quantityUnit: 'KILOGRAM' as const,
  baseWeightValue: null,
  baseWeightUnit: null,
  percentage: null,
  recordedAt: '2026-11-20T10:00:00Z',
};

describe('WasteRecordAssembler', () => {
  it('accepts a record without waste and without base weight', () => {
    const record = new WasteRecordAssembler().toEntityFromResource(resource);

    expect(record.quantity.value).toBe(0);
    expect(record.percentage).toBeNull();
  });

  it('calculates the percentage across units', () => {
    const record = new WasteRecordAssembler().toEntityFromResource({
      ...resource,
      quantityValue: 50,
      baseWeightValue: 1,
      baseWeightUnit: 'METRIC_TON',
    });

    expect(record.percentage?.value).toBe(5);
  });
});
