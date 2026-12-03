import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecSummuryCardComponent } from './rec-summury-card.component';

describe('RecSummuryCardComponent', () => {
  let component: RecSummuryCardComponent;
  let fixture: ComponentFixture<RecSummuryCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecSummuryCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecSummuryCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
