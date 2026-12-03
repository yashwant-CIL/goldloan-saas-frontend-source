import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-pdf-generator',
  imports: [],
  templateUrl: './pdf-generator.component.html',
  styleUrl: './pdf-generator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfGeneratorComponent {}
