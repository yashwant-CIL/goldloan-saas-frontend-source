import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerformanceInsightComponent } from './performance-insight.component';

describe('PerformanceInsightComponent', () => {
  let component: PerformanceInsightComponent;
  let fixture: ComponentFixture<PerformanceInsightComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerformanceInsightComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PerformanceInsightComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
