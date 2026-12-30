# Calling the VEDS API

Six conventions decide whether a new call works.

## A success is the payload

There is no envelope. `GET /projects` answers with the list, not with `{ data: [...] }`; the status is the status and
`Date` is the timestamp. An action with nothing to return answers `204` and no body, which Angular surfaces as `null`.

`GET /auth/session` is the one worth remembering: nobody being signed in is an answer, not a refusal, so it is `204`
rather than `401`. A `401` there would be indistinguishable from the gateway being unreachable, and the application
would sign the person out over a network blip.

## A list comes in parts

A list that grows takes `limit`, 100 at the most, and answers `items` with the addresses of the pages one can go to:
`first`, `prev`, `next` and `last`. How many entries it has, `total`, comes only for a request with `Prefer:
return=total-count`, `WITH_TOTAL`, which the pages that show the number send. `pageQuery` keeps in the address of a
table's page the cursor its link carries, `endlessList` follows `next` as a person comes to the end of the list, and
`wholeList` follows it to the end where a page needs all at once, such as the board. A cursor holds only for the
filters and the order it was given with, so changing them starts from the first page. `sort` takes the names of
fields, with `-` before one to go from the last to the first.

Fields and parameters are in `snake_case`, and the types of each feature, such as those in `task/task.ts`, name them
as the API does, so nothing is translated between the two. The controls of a form carry the same names, which is how a
refusal finds its field.

## A refusal is an RFC 9457 problem document

Every service answers a failed call with an RFC 9457 problem document carrying a message key, and `errorInterceptor`
reports it once: [Error handling](mechanisms/error-handling.md).

## Optimistic concurrency

An edit carries the version it was based on, and a stale one is refused: [Optimistic
concurrency](mechanisms/optimistic-concurrency.md).

## What a client of a project does not see

A comment is for everyone in the project or only for its team. The API leaves the team's comments out of the list and of
the count of whoever may not read them, so the front end hides nothing itself: it shows the choice to those with the
`VIEW_TEAM_COMMENTS` permission.

## Files are references

A file is a stored id exchanged for a signed link when it is needed: [File references](mechanisms/file-references.md).
