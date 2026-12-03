import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecoveryCasesComponent } from './recovery-cases.component';

describe('RecoveryCasesComponent', () => {
  let component: RecoveryCasesComponent;
  let fixture: ComponentFixture<RecoveryCasesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecoveryCasesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecoveryCasesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
