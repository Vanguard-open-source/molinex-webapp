import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, afterEach } from 'vitest';
import { IamApi } from './iam-api';
import { iamUrl } from './iam-contracts';
describe('paid owner registration contract', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
  });
  it('sends the purchase capability and waits for confirmed registration', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    let result: unknown;
    const command = {
      purchaseId: 'demo-purchase',
      purchaseToken: 'demo-capability',
      email: 'owner@example.test',
      password: 'demo-only',
      fullName: 'Demo Owner',
      millName: 'Demo Mill',
      companyName: 'Demo Company',
    };
    TestBed.inject(IamApi)
      .registerMillOwner(command)
      .subscribe((value) => (result = value));
    const request = TestBed.inject(HttpTestingController).expectOne(iamUrl('/registrations'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(command);
    expect(result).toBeUndefined();
    request.flush({ userId: 7, millId: 3 }, { status: 201, statusText: 'Created' });
    expect(result).toEqual({ userId: 7, millId: 3 });
  });
});
