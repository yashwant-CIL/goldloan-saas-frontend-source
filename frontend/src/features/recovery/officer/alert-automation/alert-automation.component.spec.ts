import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertAutomationComponent } from './alert-automation.component';

describe('AlertAutomationComponent', () => {
  let component: AlertAutomationComponent;
  let fixture: ComponentFixture<AlertAutomationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertAutomationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertAutomationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
