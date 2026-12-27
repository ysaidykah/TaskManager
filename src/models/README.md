# Data model

## User

Stores a display name, normalized unique email, bcrypt password hash, role (`admin` or `user`), and account status (`active` or `inactive`). Mongoose timestamps record creation and updates. The password hash is excluded from normal queries and stripped from JSON responses.

## Task

Stores a title, description, due date, status (`pending`, `in_progress`, or `completed`), and an `owner` ObjectId referencing `User`. Timestamps support activity tracking. A compound unique index prevents one user from creating duplicate task titles while still allowing different users to use the same title.

The API always scopes task reads, updates, and deletes by both task ID and owner ID. Removing an administrator-managed user also removes their tasks.
