-- Bird sales
CREATE TABLE IF NOT EXISTS birds (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  date           TEXT    NOT NULL DEFAULT '',
  birds          TEXT    NOT NULL DEFAULT '',
  customer_name  TEXT    NOT NULL DEFAULT '',
  location       TEXT    NOT NULL DEFAULT '',
  status         TEXT    NOT NULL DEFAULT '',
  payment_method TEXT    NOT NULL DEFAULT '',
  quantity       REAL    NOT NULL DEFAULT 0,
  unit_price     REAL    NOT NULL DEFAULT 0,
  amount         REAL    NOT NULL DEFAULT 0,
  remarks        TEXT    NOT NULL DEFAULT '',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Feed & consumable purchases
CREATE TABLE IF NOT EXISTS feeds (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  date           TEXT    NOT NULL DEFAULT '',
  item           TEXT    NOT NULL DEFAULT '',
  supplier_name  TEXT    NOT NULL DEFAULT '',
  location       TEXT    NOT NULL DEFAULT '',
  status         TEXT    NOT NULL DEFAULT '',
  payment_method TEXT    NOT NULL DEFAULT '',
  quantity       REAL    NOT NULL DEFAULT 0,
  uom            TEXT    NOT NULL DEFAULT '',
  unit_price     REAL    NOT NULL DEFAULT 0,
  amount         REAL    NOT NULL DEFAULT 0,
  remarks        TEXT    NOT NULL DEFAULT '',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_birds_date ON birds(date);
CREATE INDEX IF NOT EXISTS idx_feeds_date ON feeds(date);
