import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { IconDisplayComponent } from './icon-display.component';

describe('IconDisplayComponent', () => {
  let component: IconDisplayComponent;
  let fixture: ComponentFixture<IconDisplayComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconDisplayComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(IconDisplayComponent);
    component = fixture.componentInstance;

    // Mock the initial symbols load call in constructor
    const req = httpMock.expectOne((request) => request.url.includes('assets/icons.json'));
    req.flush([]); // Return empty list for test

    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
