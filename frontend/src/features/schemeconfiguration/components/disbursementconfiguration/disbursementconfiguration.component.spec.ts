import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DisbursementconfigurationComponent } from './disbursementconfiguration.component';

describe('DisbursementconfigurationComponent', () => {
  let component: DisbursementconfigurationComponent;
  let fixture: ComponentFixture<DisbursementconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisbursementconfigurationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DisbursementconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
