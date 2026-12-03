import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumnetsConfigurationComponent } from './documnets-configuration.component';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

describe('DocumnetsConfigurationComponent', () => {
  let component: DocumnetsConfigurationComponent;
  let fixture: ComponentFixture<DocumnetsConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumnetsConfigurationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumnetsConfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
