import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RetriveGoldDetailsComponent } from './retrive-gold-details.component';

describe('RetriveGoldDetailsComponent', () => {
  let component: RetriveGoldDetailsComponent;
  let fixture: ComponentFixture<RetriveGoldDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RetriveGoldDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RetriveGoldDetailsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
