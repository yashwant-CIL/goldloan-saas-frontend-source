import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerDecisionComponent } from './checker-decision.component';

describe('CheckerDecisionComponent', () => {
  let component: CheckerDecisionComponent;
  let fixture: ComponentFixture<CheckerDecisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerDecisionComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerDecisionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
