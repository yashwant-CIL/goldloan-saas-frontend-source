import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyEscalationsComponent } from './my-escalations.component';

describe('MyEscalationsComponent', () => {
  let component: MyEscalationsComponent;
  let fixture: ComponentFixture<MyEscalationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyEscalationsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MyEscalationsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
