CREATE TABLE IF NOT EXISTS sessions (
    session_id TEXT PRIMARY KEY,
    user_id TEXT,
    created_at TEXT
);

CREATE TABLE IF NOT EXISTS messages (
    message_id TEXT PRIMARY KEY,
    session_id TEXT,
    role TEXT,
    text TEXT,
    timestamp TEXT,
    confidence TEXT,
    escalation BOOLEAN,
    FOREIGN KEY(session_id) REFERENCES sessions(session_id)
);
