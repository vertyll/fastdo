# Translations

## One catalog, from the back end

`CatalogueLoader` (`src/app/core/i18n/catalogue-loader.ts`) loads every text the interface shows with one request,
`GET /translations/{language}`: its own labels, titles and hints under `interface.*`, and every key a service can put
in a response. FastDo ships no text itself, so an administrator can correct every word of it.

The texts under `interface.*` are declared in VEDS, by `translation-service`, in
`catalogue/interface/pl.json` and `en.json`. A new label is therefore added there first, and VEDS is released before
the FastDo that uses it; until then the label renders as its key.

While the catalog cannot be loaded there is nothing to render, so FastDo says so in both languages and offers to try
again. That message is the only text written in the code.

The catalog comes with an `ETag` and `Cache-Control: no-cache`: the browser asks each time whether the texts have
changed, and gets an empty `304` when they have not.

### Texts nobody edits

The terms of use, the privacy policy and their date, `interface.legal.*`, are locked: they change only with the code
of VEDS. The translations page shows them with a lock in place of the actions, and the back end refuses to change
them for an administrator too.

## Two tracks, and they never mix

| Track           | Response carries         | Rendered by | Language from                    |
|-----------------|--------------------------|-------------|----------------------------------|
| System messages | a key and its parameters | the client  | whatever the client is set to    |
| Data labels     | finished text            | the server  | `Accept-Language` on the request |

A status or category name is text somebody typed, so it has no key to look up; the server resolves it against
`Accept-Language`, which `languageInterceptor` sets to the picked language, and returns its `name`
ready to render. A name that is missing in that language comes in another one, so the status, category or role also says
which, in its `language`, and the name is shown with it as the `lang` attribute, for a screen reader to pronounce it
right.

A form needs every language, so the project settings load theirs from `GET /projects/{projectId}/form`, where each
category and status has its `translations`. That form is not fetched again when the language changes, which would lose
what has been typed.

> [!WARNING]
>
> Server-resolved text does not change when the user switches language — it was fetched under the old header. A
> screen showing such text must refetch on `onLangChange`, not merely re-render.

## ICU, single brace

Angular offers two ways to translate and only one can read a catalog an administrator edits.

| Property              | `@angular/localize`   | `ngx-translate`             |
|-----------------------|-----------------------|-----------------------------|
| Resolved              | at build time         | at run time                 |
| ICU plurals           | built in              | needs a `TranslateCompiler` |
| Changing language     | one bundle per locale | no rebuild                  |
| Catalog from a server | not possible          | the normal case             |

`@angular/localize` freezes the catalog into the bundle, so a correction would never reach anybody. `ngx-translate`
is used for that reason alone, and pays for it by having to add ICU back: its default parser substitutes `{{param}}`
and does nothing else, so `IcuMessageCompiler` (`src/app/core/i18n/icu-message-compiler.ts`) is registered as the
`TranslateCompiler`. It hands each message to FormatJS `intl-messageformat`, which interprets the parsed message
rather than generating code, so the page runs without `'unsafe-eval'` in its CSP. A message is parsed once per
language, on first use, and one that cannot be parsed or formatted is shown as written and logged to the console.

**The catalog is ICU, single brace.** `{{param}}` is `ngx-translate`'s own syntax and the compiler does not read
it — under ICU `{{count}}` renders as `{5}`, braces included.

Counted nouns use a plural, because Polish needs four forms:

```json
"batchDeleteConfirm": "Czy na pewno chcesz usunąć {count, plural, one{# zadanie} few{# zadania} many{# zadań} other{# zadania}}?"
```

The form that edits a text checks what VEDS checks too, with `IcuPattern`: the syntax, every plural form of the
language and no argument that no default of the key uses; leaving one out is fine. A text VEDS would refuse is not
sent. An imported spreadsheet is checked by VEDS alone, which takes all of it or nothing; the page lists every row that
is wrong.

## A missing key renders as the key

Not a fallback. A fallback substitutes another language and the reader assumes the text is finished; a bare
`interface.task.type` on screen is visible, greppable and names exactly what has to be added. No fallback language is
set, and `ReportingMissingTranslationHandler` returns the key and logs a warning naming the language and the key, once
per pair.

VEDS starts with a key that has a text in one language only. The translations page marks the missing text and can list
only such keys. The form shows the languages that have a text, and "Add a language" offers the rest of those VEDS
serves; a new language comes only with the code. Each text is saved, and given back its default, on its own.

An override whose default VEDS has changed since is marked as outdated and has a filter too. The form then shows the old
default and the new one, and the administrator keeps the override or takes the new default, as [VEDS
describes](https://github.com/vertyll/veds/blob/main/docs/mechanisms/translations.md#outdated-overrides).

Every key referenced in the code must exist in the catalog of VEDS, in one language at least; nothing checks that at
build time, so it is worth checking when adding a screen.

> [!NOTE]
>
> `environment.availableLanguages` is a constant list, while `GET /translations/languages` answers the same question.
> A language seeded in the back end therefore needs a front-end release to become selectable.

## Language tags, dates and numbers

The language is `pl` or `en`, a BCP 47 tag, in the catalog's address, in `Accept-Language`, in `<html lang>` and on
Keycloak's pages. Dates, times and numbers are written by the browser's `Intl`, which needs the country too, so
`Language.locale` gives it `pl-PL` or `en-US`. The names of days and months and the first day of the week come from
there, not from the catalog.

## Texts of the UI library

`@vertyll/ui` has no words of its own and knows nothing of `ngx-translate`. A text that is the same wherever a component
stands, such as the name of the button that closes a dialog, is given once for each kind of component, with the
`provideUi…Texts` functions in `src/app/core/ui-texts.ts`, from the catalog and as a signal, so it follows the language.
A single component may still be given its own through its input.
