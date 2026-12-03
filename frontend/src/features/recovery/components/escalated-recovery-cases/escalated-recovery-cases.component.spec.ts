import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscalatedRecoveryCasesComponent } from './escalated-recovery-cases.component';

describe('EscalatedRecoveryCasesComponent', () => {
  let component: EscalatedRecoveryCasesComponent;
  let fixture: ComponentFixture<EscalatedRecoveryCasesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscalatedRecoveryCasesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EscalatedRecoveryCasesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
