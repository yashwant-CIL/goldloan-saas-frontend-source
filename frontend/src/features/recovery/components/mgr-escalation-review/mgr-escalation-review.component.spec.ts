import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MgrEscalationReviewComponent } from './mgr-escalation-review.component';

describe('MgrEscalationReviewComponent', () => {
  let component: MgrEscalationReviewComponent;
  let fixture: ComponentFixture<MgrEscalationReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MgrEscalationReviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MgrEscalationReviewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
