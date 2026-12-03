import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoldArticalComponent } from './gold-artical.component';

describe('GoldArticalComponent', () => {
  let component: GoldArticalComponent;
  let fixture: ComponentFixture<GoldArticalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoldArticalComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GoldArticalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
