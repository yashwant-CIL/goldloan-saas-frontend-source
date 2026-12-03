import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

import { BasicloaninformationComponent } from './basicloaninformation.component';

describe('BasicloaninformationComponent', () => {
  let component: BasicloaninformationComponent;
  let fixture: ComponentFixture<BasicloaninformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BasicloaninformationComponent],
      providers: [provideRouter([]), LoanWizardStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(BasicloaninformationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
