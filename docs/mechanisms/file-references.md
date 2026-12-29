# File references

How files are uploaded, stored and shown when the front-end holds only an id.

Uploads go straight to object storage on a signed URL and only the file id reaches the service that owns the record —
see `FileUpload`. The sequence is ticket → `PUT` to storage → confirm → attach.

Deletion is asynchronous: the record is marked deleted immediately, a sweep removes the object later. A download
ticket for a deleted file is refused with **409**, but a URL handed out earlier keeps working until it expires.

> [!WARNING]
>
> A field the API does not know is refused with **400**, a misspelled one included. A request therefore names only what
> the request DTO has, and a field new to it waits for the release of VEDS that reads it.
