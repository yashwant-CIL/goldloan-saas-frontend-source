import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerWorkflowComponent } from './checker-workflow.component';
import { provideRouter } from '@angular/router';

describe('CheckerWorkflowComponent', () => {
  let component: CheckerWorkflowComponent;
  let fixture: ComponentFixture<CheckerWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerWorkflowComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerWorkflowComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
