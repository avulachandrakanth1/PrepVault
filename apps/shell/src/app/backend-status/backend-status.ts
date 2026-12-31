import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import type { WakeResponse } from '@prepvault/contracts';
import { firstValueFrom } from 'rxjs';

export type BackendState = 'checking' | 'starting' | 'ready' | 'unreachable';

const SLOW_AFTER_MS = 2_000;
const RETRY_EVERY_MS = 5_000;
const GIVE_UP_AFTER_MS = 180_000;

/** Free servers sleep when idle. This wakes them and tells the UI how it is going. */
@Injectable({ providedIn: 'root' })
export class BackendStatus {
  private readonly http = inject(HttpClient);
  private readonly currentState = signal<BackendState>('checking');
  readonly state = this.currentState.asReadonly();

  async connect(): Promise<void> {
    this.currentState.set('checking');
    // Stay quiet when the server is already awake: show the message only if it takes a while.
    const slowTimer = setTimeout(() => this.currentState.set('starting'), SLOW_AFTER_MS);
    const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;

    try {
      while (Date.now() < giveUpAt) {
        if (await this.isReady()) {
          this.currentState.set('ready');
          return;
        }
        this.currentState.set('starting');
        await new Promise((resolve) => setTimeout(resolve, RETRY_EVERY_MS));
      }
      this.currentState.set('unreachable');
    } finally {
      clearTimeout(slowTimer);
    }
  }

  private async isReady(): Promise<boolean> {
    try {
      const response = await firstValueFrom(this.http.post<WakeResponse>('/api/system/wake', null));
      return response.status === 'ready';
    } catch {
      return false;
    }
  }
}
