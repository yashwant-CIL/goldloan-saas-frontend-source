import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import {
  ControlContainer,
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { IMAGES } from '../../../../../utils/images.constants';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class NotesComponent {
  img = IMAGES;

  // formGroupKey passed by parent
  @Input() formGroupKey: string = 'note';
  private fb = inject(FormBuilder);
  private fallbackForm = this.fb.group({
    note: this.fb.group({
      note: [''],
    }),
  });

  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  // dynamically bind to the parent form key
  get note(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }
}
