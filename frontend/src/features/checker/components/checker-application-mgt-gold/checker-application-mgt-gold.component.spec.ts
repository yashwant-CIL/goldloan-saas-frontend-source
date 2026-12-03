import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerApplicationMgtGoldComponent } from './checker-application-mgt-gold.component';

describe('CheckerApplicationMgtGoldComponent', () => {
  let component: CheckerApplicationMgtGoldComponent;
  let fixture: ComponentFixture<CheckerApplicationMgtGoldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerApplicationMgtGoldComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerApplicationMgtGoldComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
