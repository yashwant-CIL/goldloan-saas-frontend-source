import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanconfigurationComponent } from './loanconfiguration.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { LoanWizardStateService } from './services/loan-wizard-state.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('LoanconfigurationComponent', () => {
  let component: LoanconfigurationComponent;
  let fixture: ComponentFixture<LoanconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanconfigurationComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        LoanWizardStateService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
