import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SourceAndAssignmentComponent } from './source-and-assignment.component';

describe('SourceAndAssignmentComponent', () => {
  let component: SourceAndAssignmentComponent;
  let fixture: ComponentFixture<SourceAndAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SourceAndAssignmentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SourceAndAssignmentComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
