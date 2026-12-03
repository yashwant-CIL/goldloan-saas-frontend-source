import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LtvconfigurationComponent } from './ltvconfiguration.component';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

describe('LtvconfigurationComponent', () => {
  let component: LtvconfigurationComponent;
  let fixture: ComponentFixture<LtvconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LtvconfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(LtvconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
