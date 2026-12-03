import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommingsoonComponent } from './commingsoon.component';

describe('CommingsoonComponent', () => {
  let component: CommingsoonComponent;
  let fixture: ComponentFixture<CommingsoonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommingsoonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CommingsoonComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
