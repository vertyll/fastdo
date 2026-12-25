import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ProjectSpace } from '../../project/project-space';
import { TaskPriorityEnum } from '../../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { Task } from '../defs/task.defs';
import { TaskLabels } from './task-labels';

const DESIGN = { id: 'c1', name: 'Design', language: 'en', color: '#3b82f6' };
const TASK = {
  id: 't1',
  name: 'Pay by card',
  type: TaskTypeEnum.STORY,
  priority: TaskPriorityEnum.HIGH,
  sprint: { id: 's1' },
  categories: [{ id: 'c1' }],
  version: 3,
} as Task;

describe('TaskLabels', () => {
  function render(plans: boolean): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
        { provide: ProjectSpace, useValue: { categories: signal([DESIGN]) } },
      ],
    });
    const fixture = TestBed.createComponent(TaskLabels);
    fixture.componentRef.setInput('task', TASK);
    fixture.componentRef.setInput('categories', [DESIGN]);
    fixture.componentRef.setInput('plans', plans);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('changes the priority and sends the rest of the task as it was', () => {
    render(true).querySelectorAll<HTMLButtonElement>('button')[1]?.click();
    [...document.querySelectorAll<HTMLButtonElement>('[uiMenuItem]')]
      .find(item => item.textContent.includes('priorities.LOW'))
      ?.click();

    const { request } = TestBed.inject(HttpTestingController).expectOne(({ url }) => url.endsWith('/tasks/t1'));
    expect(request.method).toBe('PUT');
    expect(request.body).toMatchObject({
      name: 'Pay by card',
      type: 'STORY',
      priority: 'LOW',
      sprint: { id: 's1' },
      categories: [{ id: 'c1' }],
    });
  });

  it('only shows them to one who does not plan the work', () => {
    const host = render(false);

    expect(host.querySelector('button')).toBeNull();
    expect(host.textContent).toContain('Design');
    expect(host.querySelector('app-color-label')?.getAttribute('lang')).toBe('en');
  });
});
