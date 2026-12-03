import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BiometricVerificationComponent } from './biometric-verification.component';

describe('BiometricVerificationComponent', () => {
  let component: BiometricVerificationComponent;
  let fixture: ComponentFixture<BiometricVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BiometricVerificationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BiometricVerificationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
