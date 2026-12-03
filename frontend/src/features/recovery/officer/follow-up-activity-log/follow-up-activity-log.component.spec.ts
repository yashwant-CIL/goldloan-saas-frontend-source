import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowUpActivityLogComponent } from './follow-up-activity-log.component';

describe('FollowUpActivityLogComponent', () => {
  let component: FollowUpActivityLogComponent;
  let fixture: ComponentFixture<FollowUpActivityLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FollowUpActivityLogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FollowUpActivityLogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
