import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoldArticalRouteComponent } from './gold-artical-route.component';

describe('GoldArticalRouteComponent', () => {
  let component: GoldArticalRouteComponent;
  let fixture: ComponentFixture<GoldArticalRouteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoldArticalRouteComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GoldArticalRouteComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
