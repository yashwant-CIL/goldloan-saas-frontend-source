import { TestBed } from '@angular/core/testing';

import { CustomerOnboardingFormStateService } from './customer-onboarding-form-state-service';

describe('CustomerOnboardingFormStateService', () => {
  let service: CustomerOnboardingFormStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerOnboardingFormStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
