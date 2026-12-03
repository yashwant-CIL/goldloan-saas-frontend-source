import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BranchRegistrationComponent } from './branch-registration.component';

describe('BranchRegistrationComponent', () => {
  let component: BranchRegistrationComponent;
  let fixture: ComponentFixture<BranchRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BranchRegistrationComponent],
      // Original standalone spec providers (without HttpClient):
      // providers: [provideRouter([])],

      // Added provideHttpClient() for existing BranchRegistrationComponent HttpClient dependency:
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(BranchRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with 5 sections', () => {
    expect(component.form.get('core')).toBeTruthy();
    expect(component.form.get('address')).toBeTruthy();
    expect(component.form.get('contact')).toBeTruthy();
    expect(component.form.get('capability')).toBeTruthy();
    expect(component.form.get('vault')).toBeTruthy();
  });

  it('should toggle accordion section', () => {
    const initialState = component['openSections']()['core'];
    component['toggleSection']('core');
    expect(component['openSections']()['core']).toBe(!initialState);
  });
});
