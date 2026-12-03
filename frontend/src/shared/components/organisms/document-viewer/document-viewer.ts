import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export type FileType = 'pdf' | 'image' | 'video' | 'docx' | 'doc' | 'unknown';

export interface FileItem {
  fileName: string;
}

export interface DocumentMetadata {
  id: string;
  title: string;
  subtitle: string;
  preview: string;
  fileUrl: string;
  format: string;
  size: string;
  uploadDate: string;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class DocumentViewerService {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);

  loadMetadata(id: string): Observable<FileItem> {
    const files: Record<'1' | '2' | '3' | '4' | '5' | '6', FileItem> = {
      '1': { fileName: 'aadhaar.jpg' },
      '2': { fileName: 'doc.docx' },
      '3': { fileName: 'form.pdf' },
      '4': { fileName: 'passport.jpg' },
      '5': { fileName: 'pan.jpg' },
      '6': { fileName: 'drivingLicence.jpg' },
    };

    const file = files[id as keyof typeof files];

    if (!file) {
      throw new Error('Document not found');
    }

    return of(file);
  }

  detectType(fileName: string): FileType {
    const ext = fileName.split('.').pop()?.toLowerCase();

    if (!ext) return 'unknown';

    if (ext === 'pdf') return 'pdf';

    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'image';

    if (['mp4', 'webm'].includes(ext)) return 'video';

    if (ext === 'docx') return 'docx';

    if (ext === 'doc') return 'doc';

    return 'unknown';
  }

  fetchBinary(id: string): Observable<Blob> {
    const files: Record<string, string> = {
      '1': 'assets/dummy/aadhaar.jpg',
      '2': 'assets/dummy/doc.docx',
      '3': 'assets/dummy/form.pdf',
      '4': 'assets/dummy/passport.jpg',
      '5': 'assets/dummy/pan.jpg',
      '6': 'assets/dummy/drivingLicence.jpg',
    };

    const url = files[id];

    if (!url) {
      throw new Error('File not found');
    }

    return this.http.get(url, { responseType: 'blob' });
  }
}
