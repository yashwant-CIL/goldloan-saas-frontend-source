import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckersApplicantReviewComponent } from './checkers-applicant-review.component';

describe('CheckersApplicantReviewComponent', () => {
  let component: CheckersApplicantReviewComponent;
  let fixture: ComponentFixture<CheckersApplicantReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckersApplicantReviewComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckersApplicantReviewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
