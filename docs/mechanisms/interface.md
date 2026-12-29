# The interface

What the pages are made of, and the rules that keep them alike.

## The library first

Components, directives, pipes and the theme come from `@vertyll/ui`. FastDo sets none of the theme's colors; the only
colors of its own are the ones people choose for statuses and categories, which are data. What the library lacks and
another application could use is added to the library, and a fault in one of its components is fixed there.

`shared/components` holds only what knows FastDo: an avatar that finds a stored image, a paginator with FastDo's texts,
the search field of a list.

## What scrolls and what wraps

On a phone what is one line stays one: tabs, the columns of the board and tables are moved sideways. Texts and cards
wrap.

Every list has the same `ui-filter-bar`. On a phone its filters wait in a drawer under the "Filters" button, and the
chosen ones stand under the search. On a wider screen a few filters stand in a line beside the search, while the many
of the board, the backlog and the task list open in a panel under the same button. Those filters, and the columns of
the task list, can be put in another order or hidden; `customOrder` keeps that in the browser.

A table scrolls sideways rather than wrap its cells. A cell that holds sentences, such as a description, is a
`uiTableCell` of `text`, and wraps:

```html
<td>{{ entry.work_date | appDate }}</td>
<td uiTableCell="text">{{ entry.description }}</td>
```

## A list is kept in the address

Filters, sorting and the page, its number and its cursor, are query parameters, read and written by `querySignal` and
the helpers in `shared/utils/list-query.ts`, so a list can be linked to and the back button undoes a filter.
`keepFilters` remembers them, and `restoreFilters` on the route opens the list as it was left.

> [!WARNING]
>
> The page is left out of what is remembered: a list opened on the ninth page looks empty once it is shorter.

## A long list comes in parts

A list without pages, such as the tasks of the dashboard, is an `endlessList` with a `ui-load-more` at its end. So is a
field to choose from many things: a `ui-combobox` with `remote`, whose search the server does.

## A page or a dialog

A form with many fields, such as a task or a project, is a page: it has an address, and a press beside it loses nothing.
A dialog holds what is short: the time spent on a task, a link, a sprint, a question. On the page of
a task its status, type, priority, categories and assignees are changed where they are shown. A task has one epic at
most, and becomes an epic, or stops being one, in the form, as an epic is in no other epic and in no sprint.

## A form answers next to the field

A field says what is wrong once it was changed and left, or once the form was sent, not when a person only passes
through it.

Forms are reactive. `showInvalid` marks every invalid field and moves the focus to the first one; `showServerErrors`
puts the field errors of a problem document under the fields they name.
