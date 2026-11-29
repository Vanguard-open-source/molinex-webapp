import { BaseEntity } from '../../../shared/domain/model/base-entity';

/** One value measured on a machine. */
export class OperationalReading implements BaseEntity<number> {
  id: number;
  readonly machineId: number;
  readonly variableName: string;
  readonly value: number;
  readonly unitSymbol: string;
  readonly recordedAt: Date;

  constructor(props: {
    id: number;
    machineId: number;
    variableName: string;
    value: number;
    unitSymbol: string;
    recordedAt: Date;
  }) {
    this.id = props.id;
    this.machineId = props.machineId;
    this.variableName = props.variableName;
    this.value = props.value;
    this.unitSymbol = props.unitSymbol;
    this.recordedAt = props.recordedAt;
  }
}
