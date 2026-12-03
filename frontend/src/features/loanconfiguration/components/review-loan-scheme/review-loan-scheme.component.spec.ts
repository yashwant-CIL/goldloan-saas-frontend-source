import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewLoanSchemeComponent } from './review-loan-scheme.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

describe('ReviewLoanSchemeComponent', () => {
  let component: ReviewLoanSchemeComponent;
  let fixture: ComponentFixture<ReviewLoanSchemeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewLoanSchemeComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        LoanWizardStateService,
        ToastService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewLoanSchemeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
