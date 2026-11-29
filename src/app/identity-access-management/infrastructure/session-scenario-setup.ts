import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { IamStore } from '../application/iam.store';
import { iamInterceptor } from './iam.interceptor';
import { iamUrl } from './iam-contracts';
export function sessionScenario() {
  sessionStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([iamInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const store = TestBed.inject(IamStore),
    http = TestBed.inject(HttpTestingController),
    client = TestBed.inject(HttpClient);
  vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const login = (token = 'first-token', millId = 1) => {
    store.signIn({ email: 'demo@example.test', password: 'demo' }).subscribe();
    http
      .expectOne(iamUrl('/tokens'))
      .flush(
        { id: 1, email: 'demo@example.test', token, role: 'ADMINISTRATOR', millId },
        { status: 201, statusText: 'Created' },
      );
  };
  return { store, http, client, login };
}
