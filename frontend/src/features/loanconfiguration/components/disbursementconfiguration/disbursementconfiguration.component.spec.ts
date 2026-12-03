import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisbursementconfigurationComponent } from './disbursementconfiguration.component';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

describe('DisbursementconfigurationComponent', () => {
  let component: DisbursementconfigurationComponent;
  let fixture: ComponentFixture<DisbursementconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisbursementconfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(DisbursementconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
