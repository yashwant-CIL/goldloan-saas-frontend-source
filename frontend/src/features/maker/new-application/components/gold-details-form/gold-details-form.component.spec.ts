import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoldDetailsFormComponent } from './gold-details-form.component';

describe('GoldDetailsFormComponent', () => {
  let component: GoldDetailsFormComponent;
  let fixture: ComponentFixture<GoldDetailsFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoldDetailsFormComponent],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(GoldDetailsFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
