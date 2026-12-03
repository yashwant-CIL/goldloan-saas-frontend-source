import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IdentityVerificationComponent } from './identity-verification.component';

describe('IdentityVerification', () => {
  let component: IdentityVerificationComponent;
  let fixture: ComponentFixture<IdentityVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IdentityVerificationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IdentityVerificationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
