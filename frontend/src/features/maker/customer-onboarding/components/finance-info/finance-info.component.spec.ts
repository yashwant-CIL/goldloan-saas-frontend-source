import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinanceInfoComponent } from './finance-info.component';

describe('FinanceInfoComponent', () => {
  let component: FinanceInfoComponent;
  let fixture: ComponentFixture<FinanceInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinanceInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FinanceInfoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
