import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PenalConfigurationComponent } from './penal-configuration.component';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

describe('PenalConfigurationComponent', () => {
  let component: PenalConfigurationComponent;
  let fixture: ComponentFixture<PenalConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PenalConfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(PenalConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
