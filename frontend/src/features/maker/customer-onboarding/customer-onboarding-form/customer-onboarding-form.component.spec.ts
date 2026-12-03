import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardingFormComponent } from './customer-onboarding-form.component';

describe('CustomerOnboardingFormComponent', () => {
  let component: CustomerOnboardingFormComponent;
  let fixture: ComponentFixture<CustomerOnboardingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerOnboardingFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardingFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
