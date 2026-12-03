import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { KycService } from './kyc-service';

describe('KycService', () => {
  let service: KycService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(KycService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
