import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscalateCaseViewComponent } from './escalate-case-view.component';

describe('EscalateCaseViewComponent', () => {
  let component: EscalateCaseViewComponent;
  let fixture: ComponentFixture<EscalateCaseViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscalateCaseViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EscalateCaseViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
