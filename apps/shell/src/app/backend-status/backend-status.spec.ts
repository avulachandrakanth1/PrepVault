import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BackendStatus } from './backend-status';

describe('BackendStatus', () => {
  let status: BackendStatus;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    status = TestBed.inject(BackendStatus);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => vi.useRealTimers());

  const nextWakeCall = () => http.expectOne({ method: 'POST', url: '/api/system/wake' });

  it('becomes ready without ever showing "starting" when the server is awake', async () => {
    const connecting = status.connect();
    expect(status.state()).toBe('checking');

    nextWakeCall().flush({ status: 'ready' });
    await connecting;
    expect(status.state()).toBe('ready');
  });

  it('shows "starting" when the first answer is slow', async () => {
    void status.connect();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(status.state()).toBe('starting');
  });

  it('keeps asking until the server is ready', async () => {
    const connecting = status.connect();
    nextWakeCall().flush(null, { status: 503, statusText: 'Service Unavailable' });
    await vi.advanceTimersByTimeAsync(0);
    expect(status.state()).toBe('starting');

    await vi.advanceTimersByTimeAsync(5_000);
    nextWakeCall().flush({ status: 'ready' });
    await connecting;
    expect(status.state()).toBe('ready');
  });

  it('gives up after three minutes', async () => {
    const connecting = status.connect();
    for (let elapsed = 0; elapsed < 180_000; elapsed += 5_000) {
      nextWakeCall().flush({ status: 'starting' });
      await vi.advanceTimersByTimeAsync(5_000);
    }
    await connecting;
    expect(status.state()).toBe('unreachable');
  });
});
