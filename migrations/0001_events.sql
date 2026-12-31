CREATE TABLE events (
 id TEXT PRIMARY KEY NOT NULL CHECK(length(trim(id)) BETWEEN 1 AND 80),
 title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160),
 description TEXT NOT NULL DEFAULT '',
 location TEXT NOT NULL CHECK(length(trim(location)) BETWEEN 1 AND 250),
 starts_at INTEGER NOT NULL CHECK(starts_at > 0),
 ends_at INTEGER CHECK(ends_at IS NULL OR ends_at >= starts_at),
 image_url TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 published_at INTEGER,
 created_at INTEGER NOT NULL DEFAULT (unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
 CHECK(status <> 'published' OR published_at IS NOT NULL)
);
CREATE INDEX events_status_starts_at ON events(status, starts_at, id);
