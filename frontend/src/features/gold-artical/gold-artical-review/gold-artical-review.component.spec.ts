import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoldArticalReviewComponent } from './gold-artical-review.component';

describe('GoldArticalReviewComponent', () => {
  let component: GoldArticalReviewComponent;
  let fixture: ComponentFixture<GoldArticalReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoldArticalReviewComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GoldArticalReviewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
