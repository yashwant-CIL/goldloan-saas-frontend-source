import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreclosureConfigurationComponent } from './preclosure-configuration.component';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

describe('PreclosureConfigurationComponent', () => {
  let component: PreclosureConfigurationComponent;
  let fixture: ComponentFixture<PreclosureConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreclosureConfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(PreclosureConfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
