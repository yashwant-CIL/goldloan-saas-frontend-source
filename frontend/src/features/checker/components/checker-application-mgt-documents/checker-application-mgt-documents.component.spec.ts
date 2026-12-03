import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckerApplicationMgtDocumentsComponent } from './checker-application-mgt-documents.component';

describe('CheckerApplicationMgtDocumentsComponent', () => {
  let component: CheckerApplicationMgtDocumentsComponent;
  let fixture: ComponentFixture<CheckerApplicationMgtDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckerApplicationMgtDocumentsComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckerApplicationMgtDocumentsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
