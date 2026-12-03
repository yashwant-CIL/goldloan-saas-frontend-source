import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AllRecoveryComponent } from './all-recovery.component';

describe('AllRecoveryComponent', () => {
  let component: AllRecoveryComponent;
  let fixture: ComponentFixture<AllRecoveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllRecoveryComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AllRecoveryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
