
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'viewer',
  refresh_token TEXT
);

INSERT INTO users (name,email,password,role)
VALUES (
 'Admin',
 'admin@demo.com',
 '$2a$10$KIXQ4Z9Z5r0lYp3nVJ8EHuQp1YqQz5z8vPzZ1F2c3QK5vQv2',
 'admin'
);

CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  score INT
);

