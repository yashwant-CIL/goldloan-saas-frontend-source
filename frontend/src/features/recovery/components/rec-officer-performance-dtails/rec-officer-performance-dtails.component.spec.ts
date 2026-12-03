import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecOfficerPerformanceDtailsComponent } from './rec-officer-performance-dtails.component';

describe('RecOfficerPerformanceDtailsComponent', () => {
  let component: RecOfficerPerformanceDtailsComponent;
  let fixture: ComponentFixture<RecOfficerPerformanceDtailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecOfficerPerformanceDtailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecOfficerPerformanceDtailsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
