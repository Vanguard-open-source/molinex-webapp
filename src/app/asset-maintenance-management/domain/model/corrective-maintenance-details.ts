/** The API requires failure and action; cause and downtime may be unknown. */
export class CorrectiveMaintenanceDetails {
  readonly #failure: string;
  readonly #cause: string | null;
  readonly #actionTaken: string;
  readonly #downtimeMinutes: number | null;

  constructor(props: {
    failure: string;
    cause: string | null;
    actionTaken: string;
    downtimeMinutes: number | null;
  }) {
    if (!props.failure.trim() || !props.actionTaken.trim()) {
      throw new Error('Failure and corrective action are required.');
    }
    const downtime = props.downtimeMinutes;
    if (downtime !== null && (!Number.isInteger(downtime) || downtime < 0)) {
      throw new Error('Downtime must be a nonnegative integer when provided.');
    }
    this.#failure = props.failure.trim();
    this.#cause = props.cause?.trim() || null;
    this.#actionTaken = props.actionTaken.trim();
    this.#downtimeMinutes = downtime;
  }

  get failure(): string {
    return this.#failure;
  }

  get cause(): string | null {
    return this.#cause;
  }

  get actionTaken(): string {
    return this.#actionTaken;
  }

  get downtimeMinutes(): number | null {
    return this.#downtimeMinutes;
  }
}
