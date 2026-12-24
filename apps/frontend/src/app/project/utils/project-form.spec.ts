import { StatusStageEnum } from '../defs/project.defs';
import { categoryForm, projectForm, statusForm, translationsOf } from './project-form';

describe('projectForm', () => {
  it('asks for a name of at least three characters', () => {
    const { name } = projectForm().controls;
    expect(name.valid).toBe(false);

    name.setValue('ab');
    expect(name.valid).toBe(false);

    name.setValue('abc');
    expect(name.valid).toBe(true);
  });

  it('is invalid while one of its statuses or categories has no name in a language', () => {
    const form = projectForm();
    form.controls.name.setValue('Website');
    form.controls.categories.push(categoryForm());
    expect(form.valid).toBe(false);

    const { names } = form.controls.categories.at(0).controls;
    names.controls['pl'].setValue('Projektowanie');
    expect(form.valid).toBe(false);

    names.controls['en'].setValue('Design');
    expect(form.valid).toBe(true);
  });

  it('gives a new status the stage of work not begun', () => {
    expect(statusForm({ names: { pl: 'Nowe', en: 'New' } }).getRawValue()).toMatchObject({
      id: null,
      stage: StatusStageEnum.TODO,
    });
  });
});

describe('translationsOf', () => {
  it('takes the names of every language, trimmed', () => {
    expect(translationsOf({ pl: ' Nowe ', en: 'New' })).toEqual([
      { language: 'pl', name: 'Nowe' },
      { language: 'en', name: 'New' },
    ]);
  });

  it('keeps a description, and a language the form does not know', () => {
    const existing = [
      { language: 'pl', name: 'Nowe', description: 'Opis' },
      { language: 'de', name: 'Neu' },
    ];

    expect(translationsOf({ pl: 'Do zrobienia' }, existing)).toEqual([
      { language: 'de', name: 'Neu' },
      { language: 'pl', name: 'Do zrobienia', description: 'Opis' },
    ]);
  });
});
