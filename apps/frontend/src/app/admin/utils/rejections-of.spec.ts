import { HttpErrorResponse } from '@angular/common/http';
import { rejectionsOf } from './rejections-of';

const refused = (params: object): HttpErrorResponse =>
  new HttpErrorResponse({ status: 400, error: { code: 'translation.import.rejected', params } });

describe('rejectionsOf', () => {
  it('is what is wrong with each row, when the back end names them', () => {
    const rejections = [{ row: 3, key: 'task.title', language: null, code: 'translation.key.not_found', params: {} }];

    expect(rejectionsOf(refused({ count: 1, rejections }))).toEqual(rejections);
    expect(rejectionsOf(refused({ expected: 'key, service' }))).toEqual([]);
    expect(rejectionsOf(new Error('No network'))).toEqual([]);
  });
});
