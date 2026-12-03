import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

import { FeeschargesconfigurationComponent } from './feeschargesconfiguration.component';

describe('FeeschargesconfigurationComponent', () => {
  let component: FeeschargesconfigurationComponent;
  let fixture: ComponentFixture<FeeschargesconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeeschargesconfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(FeeschargesconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
