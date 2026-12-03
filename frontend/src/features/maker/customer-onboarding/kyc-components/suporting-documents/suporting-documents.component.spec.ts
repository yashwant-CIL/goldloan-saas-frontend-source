import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuportingDocumentsComponent } from './suporting-documents.component';

describe('SuportingDocumentsComponent', () => {
  let component: SuportingDocumentsComponent;
  let fixture: ComponentFixture<SuportingDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuportingDocumentsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SuportingDocumentsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
