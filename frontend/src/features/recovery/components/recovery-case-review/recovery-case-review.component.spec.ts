import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecoveryCaseReviewComponent } from './recovery-case-review.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

describe('RecoveryCaseReviewComponent', () => {
  let component: RecoveryCaseReviewComponent;
  let fixture: ComponentFixture<RecoveryCaseReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecoveryCaseReviewComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RecoveryCaseReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to the loan details tab', () => {
    expect(component.activeTab).toBe('loan');
  });

  it('should switch tabs when setActiveTab is called', () => {
    component.setActiveTab('payment');
    expect(component.activeTab).toBe('payment');
  });
});
