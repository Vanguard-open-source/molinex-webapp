/** Calendar days (YYYY-MM-DD), both included. The server reads them in UTC. */
export interface ReportPeriod {
  start: string;
  end: string;
}

export const isValidPeriod = ({ start, end }: ReportPeriod): boolean =>
  !!start && !!end && start <= end;
