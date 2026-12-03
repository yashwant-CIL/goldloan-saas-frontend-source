import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LtvconfigurationComponent } from './ltvconfiguration.component';

describe('LtvconfigurationComponent', () => {
  let component: LtvconfigurationComponent;
  let fixture: ComponentFixture<LtvconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LtvconfigurationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LtvconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
