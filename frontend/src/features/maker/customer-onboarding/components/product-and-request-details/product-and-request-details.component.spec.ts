import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductAndRequestDetailsComponent } from './product-and-request-details.component';

describe('ProductAndRequestDetailsComponent', () => {
  let component: ProductAndRequestDetailsComponent;
  let fixture: ComponentFixture<ProductAndRequestDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductAndRequestDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductAndRequestDetailsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
