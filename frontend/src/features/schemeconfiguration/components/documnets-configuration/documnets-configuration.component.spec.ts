import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DocumnetsConfigurationComponent } from './documnets-configuration.component';

describe('DocumnetsConfigurationComponent', () => {
  let component: DocumnetsConfigurationComponent;
  let fixture: ComponentFixture<DocumnetsConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumnetsConfigurationComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumnetsConfigurationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
