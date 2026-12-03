import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerApplicationMgtVerificationComponent } from './checker-application-mgt-verification.component';

describe('CheckerApplicationMgtVerificationComponent', () => {
  let component: CheckerApplicationMgtVerificationComponent;
  let fixture: ComponentFixture<CheckerApplicationMgtVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerApplicationMgtVerificationComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerApplicationMgtVerificationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
