import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchemeconfigurationComponent } from './schemeconfiguration.component';

import { provideRouter } from '@angular/router';

describe('SchemeconfigurationComponent', () => {
  let component: SchemeconfigurationComponent;
  let fixture: ComponentFixture<SchemeconfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchemeconfigurationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SchemeconfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
