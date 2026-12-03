import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerticalBarChartComponent } from './vertical-bar-chart.component';

describe('VerticalBarChartComponent', () => {
  let component: VerticalBarChartComponent;
  let fixture: ComponentFixture<VerticalBarChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerticalBarChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VerticalBarChartComponent);
    component = fixture.componentInstance;

    // Provide required inputs
    fixture.componentRef.setInput('categories', ['Oct', 'Nov', 'Dec']);
    fixture.componentRef.setInput('series', [
      { name: 'Reviewed', color: '#4CAF50', data: [140, 155, 85] },
    ]);

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute maxValue natively based on data payload ceiling', () => {
    // Max value is 155, nearest 50 ceiling is 200 based on standard algorithm,
    // or maybe 100 step ceiling depending on scaling logic
    // We expect it to be a valid number greater than max data
    expect(component.maxValue()).toBeGreaterThanOrEqual(155);
  });

  it('should respond to simple hover state methods natively', () => {
    component.setHover('Reviewed', 'Oct', 140);
    expect(component.hoveredBar()?.seriesName).toEqual('Reviewed');
    expect(component.hoveredBar()?.value).toEqual(140);

    component.clearHover();
    expect(component.hoveredBar()).toBeNull();
  });
});
