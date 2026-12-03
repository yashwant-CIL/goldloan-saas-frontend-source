import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewLoanSchemeComponent } from './review-loan-scheme.component';

describe('ReviewLoanSchemeComponent', () => {
  let component: ReviewLoanSchemeComponent;
  let fixture: ComponentFixture<ReviewLoanSchemeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewLoanSchemeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewLoanSchemeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
