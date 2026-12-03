import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerApplicationMgtHistoryComponent } from './checker-application-mgt-history.component';

describe('CheckerApplicationMgtHistoryComponent', () => {
  let component: CheckerApplicationMgtHistoryComponent;
  let fixture: ComponentFixture<CheckerApplicationMgtHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerApplicationMgtHistoryComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerApplicationMgtHistoryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
