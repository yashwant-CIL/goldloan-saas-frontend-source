import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionRecoveryDashboardComponent } from './collection-recovery-dashboard.component';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

describe('CollectionRecoveryDashboardComponent', () => {
  let component: CollectionRecoveryDashboardComponent;
  let fixture: ComponentFixture<CollectionRecoveryDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CollectionRecoveryDashboardComponent],
      providers: [provideCharts(withDefaultRegisterables())],
    }).compileComponents();

    fixture = TestBed.createComponent(CollectionRecoveryDashboardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
