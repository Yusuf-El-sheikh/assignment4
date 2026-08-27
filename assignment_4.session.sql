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

-- problem 5 sol

ALTER TABLE products ADD COLUMN category VARCHAR(50);

ALTER TABLE products DROP COLUMN category;

ALTER TABLE suppliers ALTER COLUMN contact_number TYPE VARCHAR(15);

ALTER TABLE products ALTER COLUMN name SET NOT NULL;

-- problem 9 sol

SELECT products.id AS product_id, products.name AS product_name, SUM(sales.quantity_sold) 
FROM sales INNER JOIN products 
ON sales.product_id = products.id
GROUP BY products.id, products.name;

-- problem 10 sol

SELECT id, name, stock FROM products ORDER BY stock DESC LIMIT 1;

-- problem 11 sol

SELECT * FROM suppliers WHERE name LIKE 'F%';

-- problem 12 sol

--could have used the left join and use where clause = null but this was more intersting :D
SELECT id, name FROM products
WHERE id NOT IN (SELECT DISTINCT product_id FROM sales); 

-- problem 13 sol

SELECT products.name, quantity_sold, sale_date FROM sales INNER JOIN products ON sales.product_id = products.id ;

-- problem 14 sol

CREATE USER  store_manager WITH password '123456789';

GRANT USAGE ON SCHEMA assignment_4 TO store_manager;

GRANT SELECT, UPDATE, INSERT ON ALL TABLES IN SCHEMA assignment_4 TO store_manager;

-- problem 15 sol

REVOKE UPDATE ON ALL TABLES IN SCHEMA assignment_4 FROM store_manager;

-- problem 16 sol

GRANT DELETE ON TABLE assignment_4.sales TO store_manager;