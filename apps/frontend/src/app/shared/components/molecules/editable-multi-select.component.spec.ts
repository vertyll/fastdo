import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { EditableMultiSelectComponent } from './editable-multi-select.component';

@Component({
  imports: [ReactiveFormsModule, EditableMultiSelectComponent],
  template: `<app-editable-multi-select id="people" [dataArray]="people" [formControl]="control" />`,
})
class HostComponent {
  public readonly people = [
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
  ];
  public readonly control = new FormControl<number[]>([1]);
}

describe('EditableMultiSelectComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  });

  async function render(): Promise<{
    fixture: ComponentFixture<HostComponent>;
    control: FormControl<number[] | null>;
    select: MatSelect;
  }> {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const select = fixture.debugElement.query(By.directive(MatSelect)).componentInstance as MatSelect;
    return { fixture, control: fixture.componentInstance.control, select };
  }

  it('shows the value of the form, first and after a change', async () => {
    const { fixture, control, select } = await render();
    expect(select.value).toEqual([1]);

    control.setValue([2]);
    await fixture.whenStable();

    expect(select.triggerValue).toBe('Grace');
  });

  it('gives the form what the user picks, and marks it touched', async () => {
    const { fixture, control, select } = await render();

    select.open();
    await fixture.whenStable();
    select.options.last._selectViaInteraction();

    expect(control.value).toEqual([1, 2]);
    expect(control.touched).toBe(true);
  });

  it('is disabled with its control', async () => {
    const { fixture, control, select } = await render();

    control.disable();
    await fixture.whenStable();
    expect(select.disabled).toBe(true);

    control.enable();
    await fixture.whenStable();
    expect(select.disabled).toBe(false);
  });
});
