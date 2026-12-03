import {
  Component,
  input,
  signal,
  inject,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  PLATFORM_ID,
  effect,
} from '@angular/core';

import { CommonModule, NgClass, isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { renderAsync } from 'docx-preview';
import { DocumentViewerService } from './document-viewer';

import { DynamicPdfService } from '../pdf-generator/pdf.service';
import { DynamicPdfConfig } from '../pdf-generator/pdf.models';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, NgClass],
  templateUrl: './document-viewer.component.html',
  styleUrl: './document-viewer.component.scss',
})
export class DocumentViewerComponent implements AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private viewer = inject(DocumentViewerService);
  private pdfService = inject(DynamicPdfService);
  pdfConfig = input<DynamicPdfConfig | null>(null);
  // pdfData = input<Record<string, unknown> | null>(null);

  private isBrowser = isPlatformBrowser(this.platformId);

  fileId = input<string>();
  customClass = input<string>();

  fileUrl = signal<string | null>(null);

  fileType = signal<'pdf' | 'image' | 'video' | 'docx' | 'doc' | 'unknown'>('unknown');

  // zoom = signal(1.2);

  private objectUrl?: string;
  private pdfWorkerInitialized = false;

  @ViewChild('pdfCanvas')
  pdfCanvas?: ElementRef<HTMLCanvasElement>;

  @ViewChild('docxContainer')
  docxContainer?: ElementRef<HTMLDivElement>;

  // async ngAfterViewInit() {
  //   if (!this.isBrowser) return;

  //   const id = this.fileId();
  //   if (!id) return;

  //   try {
  //     const meta = await firstValueFrom(this.viewer.loadMetadata(id));

  //     const type = this.viewer.detectType(meta.fileName);
  //     this.fileType.set(type);

  //     const blob = await firstValueFrom(this.viewer.fetchBinary(id));

  //     if (!(blob instanceof Blob)) return;

  //     const url = URL.createObjectURL(blob);
  //     this.objectUrl = url;

  //     this.fileUrl.set(url);

  //     if (type === 'pdf') {
  //       await this.renderPdf(url);
  //     }

  //     if (type === 'docx') {
  //       await this.renderDocx(blob);
  //     }
  //   } catch {
  //     /* prevent test crashes */
  //   }
  // }

  constructor() {
    effect(() => {
      const config = this.pdfConfig();
      // const data = this.pdfData()

      if (!this.isBrowser) return;

      if (config) {
        this.generatePdf();
      }
    });
  }
  async ngAfterViewInit() {
    if (!this.isBrowser) return;

    //  const config = this.pdfConfig()
    //  const data = this.pdfData()

    //  PRIORITY: GENERATED PDF
    //  if (config && data) {
    //   await this.generatePdf()
    //   return
    //  }

    // FALLBACK: API FLOW (your existing logic)
    const id = this.fileId();
    if (!id) return;

    try {
      const meta = await firstValueFrom(this.viewer.loadMetadata(id));

      const type = this.viewer.detectType(meta.fileName);
      this.fileType.set(type);

      const blob = await firstValueFrom(this.viewer.fetchBinary(id));

      if (!(blob instanceof Blob)) return;

      await this.loadBlob(blob);
    } catch {
      console.log('Document loading failed, and no config provided for PDF generation.');
    }
  }

  async renderPdf(url: string) {
    if (!this.isBrowser) return;
    const container = this.pdfCanvas?.nativeElement.parentElement;
    if (!container) return;

    try {
      const pdfjs = await import('pdfjs-dist');
      if (!this.pdfWorkerInitialized) {
        pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.mjs';
        this.pdfWorkerInitialized = true;
      }

      const pdf = await pdfjs.getDocument(url).promise;

      // Remove previous canvases if any
      const existingCanvases = container.querySelectorAll('canvas');
      existingCanvases.forEach((c) => c.remove());

      // Render all pages
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        const viewport = page.getViewport({ scale: 1 });
        const containerWidth = container.clientWidth ?? 800;
        const scale = containerWidth / viewport.width;
        const scaledViewport = page.getViewport({ scale });

        // Create a new canvas for each page
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        canvas.style.display = 'block';
        canvas.style.marginBottom = '12px';

        await page.render({
          canvas,
          canvasContext: ctx,
          viewport: scaledViewport,
        }).promise;

        container.appendChild(canvas);
      }
    } catch (err) {
      console.error('PDF rendering failed', err);
    }
  }

  async renderDocx(blob: Blob) {
    if (!this.isBrowser) return;
    if (!this.docxContainer) return;

    if (typeof blob.arrayBuffer !== 'function') return;

    try {
      const buffer = await blob.arrayBuffer();

      await renderAsync(buffer, this.docxContainer.nativeElement, undefined, {
        className: 'docx-preview',
        inWrapper: true,
        ignoreWidth: false,
        ignoreHeight: true,
        ignoreFonts: false,
        ignoreLastRenderedPageBreak: true,
        breakPages: true,
        renderHeaders: true,
        renderFooters: true,
        renderFootnotes: true,
        renderEndnotes: true,
        useBase64URL: true,
      });

      requestAnimationFrame(() => {
        this.scaleDocx();
      });
    } catch {
      /* avoid test crash */
    }
  }

  private scaleDocx() {
    if (!this.docxContainer) return;

    const doc = this.docxContainer.nativeElement;
    const container = doc.parentElement;

    if (!container) return;

    const docWidth = doc.scrollWidth;
    const containerWidth = container.clientWidth;

    if (docWidth > containerWidth) {
      const scale = containerWidth / docWidth;

      doc.style.transform = `scale(${scale})`;
      doc.style.transformOrigin = 'top left';
    }
  }

  async generatePdf() {
    if (!this.isBrowser) return;
    await Promise.resolve();
    const config = this.pdfConfig();
    // const data = this.pdfData();

    if (!config) {
      console.warn('Missing config/data in viewer');
      return;
    }

    try {
      const blob = await this.pdfService.generate(config);
      await this.loadBlob(blob);
    } catch (e) {
      console.error('PDF generation failed', e);
    }
  }

  private async loadBlob(blob: Blob) {
    const url = URL.createObjectURL(blob);
    this.objectUrl = url;
    this.fileUrl.set(url);

    const type = this.detectBlobType(blob);
    this.fileType.set(type);

    if (type === 'pdf') {
      await this.renderPdf(url);
    }

    if (type === 'docx') {
      await this.renderDocx(blob);
    }
  }

  private detectBlobType(blob: Blob): 'pdf' | 'image' | 'video' | 'docx' | 'doc' | 'unknown' {
    const type = blob.type;

    if (type.includes('pdf')) return 'pdf';
    if (type.includes('image')) return 'image';
    if (type.includes('video')) return 'video';
    if (type.includes('word')) return 'docx';

    return 'unknown';
  }

  // download() {

  //  if (!this.objectUrl) return
  //  const a = document.createElement('a')
  //  a.href = this.objectUrl
  //  a.download = 'document.pdf'
  //  a.click()

  // }

  ngOnDestroy() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }
  }
}
