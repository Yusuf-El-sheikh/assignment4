CREATE TABLE IF NOT EXISTS suppliers(

    id                  SERIAL PRIMARY KEY,
    name                VARCHAR(50) NOT NULL,
    contact_number      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products(

    id          SERIAL PRIMARY KEY,
    supplier_id INT REFERENCES suppliers(id) NOT NULL,
    name        TEXT NOT NULL,
    price       DECIMAL NOT NULL,
    stock       INT NOT NULL
);

CREATE TABLE IF NOT EXISTS sales(

    id              SERIAL PRIMARY KEY,
    product_id      INT REFERENCES products(id) NOT NULL,
    quantity_sold   INT NOT NULL,
    sale_date       DATE NOT NULL
);