import { MachineAssembler } from './machine-assembler';

describe('Machine status timestamps', () => {
  const resource = {
    id: 7,
    code: 'M-7',
    name: 'Husker',
    model: 'H-200',
    status: 'OPERATIONAL' as const,
    statusChangedAt: null,
  };
  it('preserves an unknown legacy timestamp without inventing 1970', () => {
    const assembler = new MachineAssembler();
    const machine = assembler.toEntityFromResource(resource);
    expect(machine.statusChangedAt).toBeNull();
    expect(assembler.toResourceFromEntity(machine)).toEqual(resource);
  });
  it('preserves a known timestamp returned by the server', () => {
    const assembler = new MachineAssembler();
    const timestamp = '2026-11-28T10:00:00.000Z';
    const machine = assembler.toEntityFromResource({ ...resource, statusChangedAt: timestamp });
    expect(machine.statusChangedAt?.toISOString()).toBe(timestamp);
    expect(assembler.toResourceFromEntity(machine).statusChangedAt).toBe(timestamp);
  });
});
