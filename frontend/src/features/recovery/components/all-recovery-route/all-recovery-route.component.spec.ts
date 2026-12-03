import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllRecoveryRouteComponent } from './all-recovery-route.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
describe('AllRecoveryRouteComponent', () => {
  let component: AllRecoveryRouteComponent;
  let fixture: ComponentFixture<AllRecoveryRouteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllRecoveryRouteComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({}),
            queryParams: of({}),
            snapshot: {
              paramMap: {
                get: (key: string) => null,
              },
              queryParamMap: {
                get: (key: string) => null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AllRecoveryRouteComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
