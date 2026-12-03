import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SchemeFeeschargesconfigurationComponent } from './schemefeeschargesconfiguration.component';

describe('SchemeFeeschargesconfigurationComponent', () => {
  let component: SchemeFeeschargesconfigurationComponent;
  let fixture: ComponentFixture<SchemeFeeschargesconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchemeFeeschargesconfigurationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SchemeFeeschargesconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
