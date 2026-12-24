import { FormControl, FormGroup, Validators } from '@angular/forms';
import { showInvalid, showsErrors } from './form-errors';

describe('showsErrors', () => {
  const build = (): { name: FormControl; form: FormGroup } => {
    const name = new FormControl('', Validators.required);
    return { name, form: new FormGroup({ name }) };
  };

  it('is silent about a field that was only passed through', () => {
    const { name } = build();
    name.markAsTouched();

    expect(showsErrors(name)).toBe(false);
  });

  it('speaks once a field was changed and left', () => {
    const { name } = build();
    name.markAsDirty();
    expect(showsErrors(name)).toBe(false);

    name.markAsTouched();
    expect(showsErrors(name)).toBe(true);
  });

  it('speaks once the form was tried, until it is reset', () => {
    const { name, form } = build();
    showInvalid(form, document.createElement('form'));
    expect(showsErrors(name)).toBe(true);

    form.reset();
    name.markAsTouched();
    expect(showsErrors(name)).toBe(false);
  });

  it('goes to the first field that is wrong, past those that are right', async () => {
    const host = document.createElement('div');
    host.innerHTML = `
      <form class="ng-invalid">
        <input class="ng-valid" />
        <div class="ng-invalid"><input class="ng-valid" /><textarea class="ng-invalid"></textarea></div>
      </form>`;
    document.body.append(host);
    showInvalid(build().form, host);
    await new Promise(resolve => setTimeout(resolve));

    expect(document.activeElement?.tagName).toBe('TEXTAREA');
    host.remove();
  });

  it('says what the server refused', () => {
    const { name } = build();
    name.setErrors({ server: 'Taken' });
    name.markAsTouched();

    expect(showsErrors(name)).toBe(true);
  });
});
