import { Injectable } from '@angular/core';
import { DynamicPdfConfig, DynamicColumn, DynamicField, Role } from './pdf.models';

export interface PdfMakeInstance {
  createPdf: (doc: unknown) => {
    getBlob: (cb: (blob: Blob) => void) => void;
  };
  vfs?: unknown;
}

@Injectable({ providedIn: 'root' })
export class DynamicPdfService {
  private engine: PdfMakeInstance | null = null;

  private theme = {
    primary: '#0f172a',
    headerBg: '#f8fafc',
    sectionBg: '#e2e8f0',
    border: '#cbd5e1',
    muted: '#64748b',
  };

  private asRecord(value: unknown): Record<string, unknown> {
    return value as Record<string, unknown>;
  }

  async load(): Promise<PdfMakeInstance> {
    if (this.engine) return this.engine;

    const pdfMakeModule = await import('pdfmake/build/pdfmake');
    const fontsModule = await import('pdfmake/build/vfs_fonts');

    const pdfMake = (pdfMakeModule.default ?? pdfMakeModule) as unknown as PdfMakeInstance;
    pdfMake.vfs = (fontsModule as unknown as { pdfMake: { vfs: unknown } }).pdfMake.vfs;

    this.engine = pdfMake;
    return pdfMake;
  }

  private hasAccess(role: Role, allowed?: Role[]) {
    return !allowed || allowed.includes(role);
  }

  private sanitize(v: unknown): string {
    if (v === null || v === undefined) return '-';
    return String(v);
  }

  // MASKING (BANK LEVEL)
  private mask(value: string, type?: string): string {
    if (!value) return '-';

    switch (type) {
      case 'aadhaar':
        return value.replace(/\d(?=\d{4})/g, 'X');
      case 'pan':
        return value.replace(/.(?=.{4})/g, 'X');
      case 'account':
        return value.replace(/\d(?=\d{4})/g, '*');
      case 'mobile':
        return value.replace(/\d(?=\d{2})/g, 'X');
      default:
        return value;
    }
  }

  //  BANK HEADER
  private header(title: string) {
    return {
      stack: [
        {
          columns: [
            {
              stack: [
                { text: 'YOUR BANK NAME', bold: true, fontSize: 14, color: this.theme.primary },
                { text: title, fontSize: 10, color: this.theme.muted },
              ],
            },
            {
              stack: [
                { text: new Date().toLocaleDateString(), alignment: 'right', fontSize: 9 },
                { text: 'CONFIDENTIAL', alignment: 'right', fontSize: 8, color: 'red' },
              ],
            },
          ],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 8, x2: 515, y2: 8, lineWidth: 1 }],
        },
      ],
      margin: [0, 0, 0, 12],
    };
  }

  //  CLEAN SECTION TITLE
  private sectionTitle(title: string) {
    return {
      stack: [
        {
          text: title,
          bold: true,
          fontSize: 11,
          margin: [0, 10, 0, 4],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5 }],
        },
      ],
    };
  }

  //  CARD DESIGN (BANK STYLE GRID)
  private renderCards<T extends Record<string, unknown>>(
    fields: DynamicField<T>[],
    data: T,
    role: Role,
  ) {
    const rows: unknown[] = [];
    let current: unknown[] = [];

    for (const f of fields) {
      if (!this.hasAccess(role, f.roles)) continue;
      if (f.visible === false) continue;

      const raw = this.sanitize(data[f.key]);
      const value = this.mask(raw, (f as unknown as { mask?: string }).mask);

      current.push({
        stack: [
          {
            text: f.label.toUpperCase(),
            fontSize: 7,
            color: this.theme.muted,
          },
          {
            text: value,
            bold: true,
            fontSize: 9,
          },
        ],
        margin: [0, 6, 10, 6],
      });

      if (current.length === 2) {
        rows.push(current);
        current = [];
      }
    }

    if (current.length) rows.push([current[0], {}]);

    return [
      {
        table: { widths: ['50%', '50%'], body: rows },
        layout: {
          hLineWidth: () => 0,
          vLineWidth: () => 0,
        },
      },
    ];
  }

  // BANK TABLE (STRICT ALIGNMENT)
  private renderTable<T extends Record<string, unknown>>(columns: DynamicColumn<T>[], rows: T[]) {
    const header = columns.map((c) => ({
      text: c.label,
      bold: true,
      fontSize: 9,
      fillColor: this.theme.headerBg,
      margin: [5, 6, 5, 6],
      alignment: c.align ?? 'left',
    }));

    const body = rows.map((r) =>
      columns.map((c) => ({
        text: this.sanitize(r[c.key]),
        fontSize: 9,
        margin: [5, 4, 5, 4],
        alignment: c.align ?? 'left',
      })),
    );

    return [
      {
        table: {
          headerRows: 1,
          widths: columns.map((c) => c.width ?? '*'),
          body: [header, ...body],
        },
        layout: {
          paddingLeft: () => 0,
          paddingRight: () => 0,
          paddingTop: () => 0,
          paddingBottom: () => 0,

          hLineWidth: (i: number) => (i === 0 ? 1 : 0.5),
          vLineWidth: () => 0.5,

          hLineColor: () => this.theme.border,
          vLineColor: () => this.theme.border,
        },
      },
    ];
  }

  async generate(config: DynamicPdfConfig): Promise<Blob> {
    const pdfMake = await this.load();

    const content: unknown[] = [];

    content.push(this.header(config.title));

    for (const sec of config.sections) {
      if (!this.hasAccess(config.role, sec.roles)) continue;

      content.push(this.sectionTitle(sec.title));

      if (sec.type === 'cards') {
        content.push(...this.renderCards(sec.fields, this.asRecord(sec.data), config.role));
      }

      if (sec.type === 'table') {
        content.push(...this.renderTable(sec.columns, sec.data as Record<string, unknown>[]));
      }
    }

    const doc = {
      content,
      pageMargins: [40, 40, 40, 40],

      watermark: config.watermark ? { text: config.watermark, opacity: 0.05 } : undefined,

      footer: (c: number, t: number) => ({
        text: `Page ${c} of ${t}`,
        alignment: 'right',
        fontSize: 8,
        margin: [0, 5, 20, 0],
      }),
    };

    return new Promise((res) => pdfMake.createPdf(doc).getBlob(res));
  }

  async preview(config: DynamicPdfConfig) {
    const blob = await this.generate(config);
    return URL.createObjectURL(blob);
  }
}
