import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { FieldComponent } from '../../../../../shared/ui/select/field.component';
import { SegmentedComponent } from '../../../../../shared/ui/select/segmented.component';
import { SwitchComponent } from '../../../../../shared/ui/select/switch.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';
import { SelectInputComponent } from '../../profile-kit/select-input/select-input.component';

let pwSeq = 0;

function calcStrength(p: string): number {
  let s = 0;
  if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

@Component({
  selector: 'app-password-dialog',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    FieldComponent,
    IconComponent,
    InlineNoteComponent,
    SegmentedComponent,
    SelectInputComponent,
    SwitchComponent,
  ],
  templateUrl: './password-dialog.component.html',
  styleUrl: './password-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordDialogComponent {
  readonly adminEmail = input.required<string>();
  readonly initialMode = input<'change' | 'reset'>('change');

  readonly closed = output<void>();
  readonly confirmed = output<'change' | 'reset'>();

  readonly uid = `pw-${++pwSeq}`;
  readonly mode = signal<'change' | 'reset'>('change');
  readonly pw = signal('');
  readonly pw2 = signal('');
  readonly show = signal(false);
  readonly force = signal(true);
  readonly signOut = signal(true);
  readonly expiry = signal('24 hours');

  readonly expiryOptions = ['1 hour', '24 hours', '72 hours'].map((x) => ({
    value: x,
    label: x,
  }));
  readonly strengthBars = [0, 1, 2, 3];
  readonly strengthLabels = ['Weak', 'Weak', 'Fair', 'Good', 'Strong'];

  constructor() {
    effect(() => {
      this.mode.set(this.initialMode());
    });
  }

  readonly strength = computed(() => calcStrength(this.pw()));
  readonly rules = computed(() => {
    const p = this.pw();
    return [
      { label: 'At least 12 characters', ok: p.length >= 12 },
      { label: 'Upper and lower case letters', ok: /[a-z]/.test(p) && /[A-Z]/.test(p) },
      { label: 'A number', ok: /\d/.test(p) },
      { label: 'A symbol', ok: /[^A-Za-z0-9]/.test(p) },
    ];
  });

  readonly mismatch = computed(() => this.pw2().length > 0 && this.pw() !== this.pw2());
  readonly missingMessage = computed(() => {
    if (this.mode() === 'reset') return '';
    if (this.strength() < 4) return 'Meet all password rules.';
    if (this.pw() !== this.pw2()) return 'Passwords must match.';
    return '';
  });

  readonly pwInputClass = computed(() => cn(INPUT_CLS, 'pr-16'));
  readonly pw2InputClass = computed(() =>
    cn(INPUT_CLS, this.mismatch() && 'border-bad focus:border-bad focus:ring-bad/15'),
  );

  barClass(index: number): string {
    const s = this.strength();
    return cn('h-1.5 flex-1 rounded-full', index < s ? (s < 3 ? 'bg-warn' : 'bg-ok') : 'bg-line');
  }

  onModeChange(val: string): void {
    this.mode.set(val === 'Change password' ? 'change' : 'reset');
  }

  onPwInput(event: Event): void {
    this.pw.set((event.target as HTMLInputElement).value);
  }

  onPw2Input(event: Event): void {
    this.pw2.set((event.target as HTMLInputElement).value);
  }

  onSignOutChange(event: Event): void {
    this.signOut.set((event.target as HTMLInputElement).checked);
  }

  submit(): void {
    if (this.missingMessage()) return;
    this.confirmed.emit(this.mode());
  }
}
