-- Picsart Academy Auth - տվյալների բազայի սխեմա
-- Idempotent է՝ կարելի է գործարկել բազմիցս (backend-ը ինքն է գործարկում սկսելիս)

CREATE TABLE IF NOT EXISTS users (
    id         SERIAL PRIMARY KEY,
    full_name  VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
