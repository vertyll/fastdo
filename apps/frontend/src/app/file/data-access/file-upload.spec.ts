import { HttpEventType, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileScopeEnum, UploadStep } from '../defs/file.defs';
import { FileUpload } from './file-upload';

describe('FileUpload', () => {
  it('says how much has been sent, then gives the stored file', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    const steps: UploadStep[] = [];
    const file = new File(['12345678'], 'brief.txt', { type: 'text/plain' });

    TestBed.inject(FileUpload)
      .upload(file, FileScopeEnum.TASK_ATTACHMENT)
      .subscribe(step => steps.push(step));
    http
      .expectOne(({ url }) => url.endsWith('/files/upload-tickets'))
      .flush({ file: { id: 'f1' }, upload_url: 'https://storage.example/f1' });
    const sent = http.expectOne('https://storage.example/f1');
    sent.event({ type: HttpEventType.UploadProgress, loaded: 2, total: 8 });
    sent.flush(null);
    http.expectOne(({ url }) => url.endsWith('/files/f1/confirmation')).flush({ id: 'f1' });

    expect(steps).toEqual([{ percent: 25 }, { stored: { id: 'f1' } }]);
    http.verify();
  });
});
