import { Component, input, output } from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule, MatSelectChange } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-editable-multi-select',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule, TranslatePipe],
  template: `
    <mat-form-field appearance="fill" class="w-full" subscriptSizing="dynamic">
      <mat-label>{{ placeholder() }}</mat-label>
      <mat-select
        [id]="id()"
        [multiple]="multiple()"
        [formControl]="selectControl"
        (selectionChange)="onSelectChange($event)"
        (openedChange)="onOpenedChange($event)"
      >
        @for (item of normalizedDataArray; track item.id) {
          <mat-option [value]="item.id">{{ item.name }}</mat-option>
        }
        @if (normalizedDataArray.length === 0) {
          <mat-option disabled>{{ 'Basic.noItemsFound' | translate }}</mat-option>
        }
      </mat-select>
    </mat-form-field>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: EditableMultiSelectComponent,
    },
  ],
})
export class EditableMultiSelectComponent implements ControlValueAccessor, Validators {
  public readonly dataArray = input.required<any[]>();
  public readonly maxSelectedItems = input<number | undefined>(undefined);
  public readonly multiple = input<boolean>(true);
  public readonly id = input.required<string>();
  public readonly minTermLength = input<number>(0);
  public readonly allowAddTag = input<boolean>(true);
  public readonly placeholder = input<string>('');
  public readonly isFloating = input<boolean>(true);

  public readonly searched = output<{ term: string }>();

  protected readonly selectControl = new FormControl<any>(null);

  private touched = false;

  public get normalizedDataArray(): Array<{ id: any; name: string }> {
    return this.dataArray().map(item => {
      if (typeof item === 'number' || typeof item === 'string') {
        return { id: item, name: String(item) };
      }
      if (typeof item.name !== 'string') {
        return { ...item, name: String(item.name) };
      }
      return item;
    });
  }

  public registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  public registerOnChange(onChange: any): void {
    this.onChange = onChange;
  }

  public writeValue(value: any): void {
    this.selectControl.setValue(value, { emitEvent: false });
  }

  public setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.selectControl.disable({ emitEvent: false });
    } else {
      this.selectControl.enable({ emitEvent: false });
    }
  }

  protected onSelectChange(event: MatSelectChange): void {
    this.markAsTouched();
    this.onChange(event.value);
  }

  protected onOpenedChange(opened: boolean): void {
    if (!opened) {
      this.markAsTouched();
    }
  }

  private onChange = (_value: any): void => {};

  private onTouched = (): void => {};

  private markAsTouched(): void {
    if (!this.touched) {
      this.onTouched();
      this.touched = true;
    }
  }
}
