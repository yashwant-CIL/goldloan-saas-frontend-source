import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { BasicschemeinformationComponent } from './basicschemeinformation.component';

describe('BasicschemeinformationComponent', () => {
  let component: BasicschemeinformationComponent;
  let fixture: ComponentFixture<BasicschemeinformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BasicschemeinformationComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(BasicschemeinformationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
