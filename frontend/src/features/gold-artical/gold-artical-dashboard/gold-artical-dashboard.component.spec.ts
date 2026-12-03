import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoldArticalDashboardComponent } from './gold-artical-dashboard.component';

describe('GoldArticalDashboardComponent', () => {
  let component: GoldArticalDashboardComponent;
  let fixture: ComponentFixture<GoldArticalDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoldArticalDashboardComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GoldArticalDashboardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
