import { MaintenanceRecordAssembler } from './maintenance-record-assembler';
import { MaintenanceRecordResource } from './maintenance-records.response';

const resource: MaintenanceRecordResource = {
  id: 3,
  machineId: 1,
  type: 'CORRECTIVE',
  performedAt: '2026-11-20T10:00:00.000Z',
  description: 'Bearing replaced',
  responsiblePrincipalId: 4,
  responsibleDisplayName: 'Technician',
  anomalyId: null,
  failure: 'Vibration',
  cause: null,
  actionTaken: 'Bearing replaced',
  downtimeMinutes: null,
};

describe('MaintenanceRecordAssembler and real API references', () => {
  const assembler = new MaintenanceRecordAssembler();

  it('round trips a corrective record without inventing unknown values', () => {
    const record = assembler.toEntityFromResource(resource);

    expect(record.correctiveDetails?.failure).toBe('Vibration');
    expect(record.correctiveDetails?.cause).toBeNull();
    expect(record.correctiveDetails?.downtimeMinutes).toBeNull();
    expect(record.anomalyId).toBeNull();
    expect(assembler.toResourceFromEntity(record)).toEqual(resource);
  });

  it.each([
    { cause: 'Bearing wear', downtimeMinutes: null, anomalyId: 8 },
    { cause: null, downtimeMinutes: 0, anomalyId: null },
    { cause: 'Bearing wear', downtimeMinutes: 75, anomalyId: 8 },
  ])('preserves supplied optional measurements and anomaly references', (optionalValues) => {
    const supplied = { ...resource, ...optionalValues };
    const record = assembler.toEntityFromResource(supplied);

    expect(record.correctiveDetails?.cause).toBe(supplied.cause);
    expect(record.correctiveDetails?.downtimeMinutes).toBe(supplied.downtimeMinutes);
    expect(record.anomalyId).toBe(supplied.anomalyId);
    expect(assembler.toResourceFromEntity(record)).toEqual(supplied);
  });

  it('preserves preventive maintenance without corrective fields', () => {
    const preventive: MaintenanceRecordResource = {
      ...resource,
      type: 'PREVENTIVE',
      failure: null,
      actionTaken: null,
    };
    const record = assembler.toEntityFromResource(preventive);

    expect(record.correctiveDetails).toBeNull();
    expect(assembler.toResourceFromEntity(record)).toEqual(preventive);
  });

  it('preserves the backend responsible principal and display name', () => {
    const record = assembler.toEntityFromResource(resource);

    expect(record.responsible.principalId).toBe(4);
    expect(record.responsible.displayName).toBe('Technician');
    const serialized = assembler.toResourceFromEntity(record);
    expect(serialized.responsiblePrincipalId).toBe(4);
    expect(serialized.responsibleDisplayName).toBe('Technician');
  });

  it.each([null, 0, -1, 1.5])(
    'rejects a missing or invalid responsible identifier',
    (principalId) => {
      const invalid = {
        ...resource,
        responsiblePrincipalId: principalId,
      } as unknown as MaintenanceRecordResource;

      expect(() => assembler.toEntityFromResource(invalid)).toThrow();
    },
  );

  it.each([null, '', '   '])(
    'rejects a missing responsible name instead of substituting one',
    (name) => {
      const invalid = {
        ...resource,
        responsibleDisplayName: name,
      } as unknown as MaintenanceRecordResource;

      expect(() => assembler.toEntityFromResource(invalid)).toThrow();
    },
  );

  it.each(['failure', 'actionTaken'] as const)(
    'rejects corrective maintenance without %s',
    (field) => {
      expect(() => assembler.toEntityFromResource({ ...resource, [field]: null })).toThrow();
    },
  );

  it('maps an empty backend collection to an empty history', () => {
    expect(assembler.toEntitiesFromResponse({ maintenanceRecords: [] })).toEqual([]);
  });

  it('maps every backend record without changing its identifiers', () => {
    const records = assembler.toEntitiesFromResponse({
      maintenanceRecords: [resource, { ...resource, id: 9, machineId: 2 }],
    });

    expect(records.map((record) => [record.id, record.machineId])).toEqual([
      [3, 1],
      [9, 2],
    ]);
  });
});
