import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataSharingPreferencesComponent } from './data-sharing-preferences';

describe('DataSharingPreferencesComponent', () => {
  let component: DataSharingPreferencesComponent;
  let fixture: ComponentFixture<DataSharingPreferencesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataSharingPreferencesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DataSharingPreferencesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
