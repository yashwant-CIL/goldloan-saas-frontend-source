import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowUpManagerComponent } from './follow-up-manager.component';

describe('FollowUpManagerComponent', () => {
  let component: FollowUpManagerComponent;
  let fixture: ComponentFixture<FollowUpManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FollowUpManagerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FollowUpManagerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
