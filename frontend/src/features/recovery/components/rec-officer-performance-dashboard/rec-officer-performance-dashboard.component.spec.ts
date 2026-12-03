import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

import { RecOfficerPerformanceDashboardComponent } from './rec-officer-performance-dashboard.component';

describe('RecOfficerPerformanceDashboardComponent', () => {
  let component: RecOfficerPerformanceDashboardComponent;
  let fixture: ComponentFixture<RecOfficerPerformanceDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecOfficerPerformanceDashboardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecOfficerPerformanceDashboardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
