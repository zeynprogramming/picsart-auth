-- Picsart Academy: students աղյուսակի սխեմա։
-- Ֆայլը կարելի է գործարկել բազմակի անգամ (idempotent), այն ապահով է նաև արդեն գոյություն ունեցող բազայի վրա։

CREATE TABLE IF NOT EXISTS students (
    id         SERIAL PRIMARY KEY,
    full_name  VARCHAR(100)  NOT NULL,
    email      VARCHAR(255)  NOT NULL UNIQUE,
    password   VARCHAR(255)  NOT NULL,   -- bcrypt hash-ը 60 նիշ է, 50-ը չէր բավականացնի
    age        INTEGER,
    created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Եթե աղյուսակը նախկինում ստեղծվել է հին սխեմայով (VARCHAR(50)), ընդլայնում ենք սյուները
ALTER TABLE students ALTER COLUMN full_name TYPE VARCHAR(100);
ALTER TABLE students ALTER COLUMN email     TYPE VARCHAR(255);
ALTER TABLE students ALTER COLUMN password  TYPE VARCHAR(255);
ALTER TABLE students ADD COLUMN IF NOT EXISTS age INTEGER;
