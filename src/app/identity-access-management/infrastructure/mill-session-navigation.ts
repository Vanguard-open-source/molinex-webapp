import { Injectable } from '@angular/core';
/** A full restart discards all cached records and capabilities of the previous mill. */
@Injectable({ providedIn: 'root' })
export class MillSessionNavigation {
  restartAt(path: string): void {
    globalThis.location.assign(path);
  }
}
