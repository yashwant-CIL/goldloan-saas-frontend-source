import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FunctionalSetupComponent } from './functional-setup.component';

describe('FunctionalSetupComponent', () => {
  let component: FunctionalSetupComponent;
  let fixture: ComponentFixture<FunctionalSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FunctionalSetupComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FunctionalSetupComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

