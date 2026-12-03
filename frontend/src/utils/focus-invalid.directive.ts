import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[appFocusInvalid]',
  standalone: true,
})
export class FocusInvalidDirective {
  constructor() {}
  private el = inject(ElementRef<HTMLFormElement>);
  focusFirstInvalid() {
    const firstInvalid = this.el.nativeElement.querySelector(
      'input.ng-invalid, select.ng-invalid, textarea.ng-invalid',
    ) as HTMLElement | null;

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}
