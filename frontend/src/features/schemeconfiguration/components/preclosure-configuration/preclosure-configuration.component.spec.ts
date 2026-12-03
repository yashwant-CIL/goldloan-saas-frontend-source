import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreclosureConfigurationComponent } from './preclosure-configuration.component';

describe('PreclosureConfigurationComponent', () => {
  let component: PreclosureConfigurationComponent;
  let fixture: ComponentFixture<PreclosureConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreclosureConfigurationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PreclosureConfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
