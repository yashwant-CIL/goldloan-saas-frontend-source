import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardingDashboardComponent } from './customer-onboarding-dashboard';

describe('CustomerOnboardingDashboardComponent', () => {
  let component: CustomerOnboardingDashboardComponent;
  let fixture: ComponentFixture<CustomerOnboardingDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerOnboardingDashboardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardingDashboardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
