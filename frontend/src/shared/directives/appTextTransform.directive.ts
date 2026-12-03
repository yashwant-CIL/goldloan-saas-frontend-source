import { Directive, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { NgControl } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
import { Subscription } from 'rxjs';

type TextTransform = 'title' | 'upper' | 'lower' | 'capitalize' | 'none';

@Directive({
  selector: '[appTextTransform]',
  standalone: true,
  providers: [TitleCasePipe],
})
export class TextTransformDirective implements OnInit, OnDestroy {
  @Input('appTextTransform')
  transformType: TextTransform = 'none';

  private readonly ngControl = inject(NgControl);
  private readonly titleCasePipe = inject(TitleCasePipe);

  private subscription?: Subscription;

  ngOnInit(): void {
    const control = this.ngControl.control;

    if (!control) return;

    this.subscription = control.valueChanges.subscribe((value) => {
      if (typeof value !== 'string' || !value) return;

      const formattedValue = this.transform(value);

      if (value !== formattedValue) {
        control.setValue(formattedValue, {
          emitEvent: false,
        });
      }
    });
  }

  private transform(value: string): string {
    switch (this.transformType) {
      case 'title':
        return this.titleCasePipe.transform(value);

      case 'upper':
        return value.toUpperCase();

      case 'lower':
        return value.toLowerCase();

      case 'capitalize':
        return value.charAt(0).toUpperCase() + value.slice(1);

      case 'none':
      default:
        return value;
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
