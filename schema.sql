CREATE TABLE IF NOT EXISTS professors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    average_rating TEXT,
    grade_average TEXT,
    num_ratings TEXT NOT NULL,
    recommendation TEXT
);

CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    professor_id INTEGER,
    course TEXT NOT NULL,
    semester TEXT NOT NULL,
    comment_text TEXT,
    rating TEXT,
    grade TEXT,
    pros TEXT,
    cons TEXT,
    difficulty TEXT,
    FOREIGN KEY (professor_id) REFERENCES professors(id)
);
