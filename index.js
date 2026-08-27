// 1 - the tables are created in the sql file

// 2 - crud ops for products 

require('dotenv').config();
const express = require('express');
const pool = require('./db');
const { parse } = require('dotenv');

const app = express();

app.use(express.json());

app.get("/products/:id", async (req, res, next) => {
    try {
        const { rows } = await pool.query(`SELECT * FROM products WHERE id = $1;`
            , [parseInt(req.params.id)]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Product not found" })
        }
        res.json(rows[0]);
    }
    catch (error) {
        next(error);
    }
})

app.get("/products", async (req, res, next) => {
    try {
        const { rows } = await pool.query("SELECT * FROM products;");
        res.status(200).json(rows);
    }
    catch (error) {
        next(error);
    }
});

app.post("/products", async (req, res, next) => {

    try {
        let supplier_id = parseInt(req.body.supplier_id);
        let name = req.body.name;
        let price = parseFloat(req.body.price);
        let stock = parseInt(req.body.stock);

        if (!name || name.trim() === '') {
            return res.status(400).json({ message: "Product name required" });
        }
        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ message: "Price must be positive" });
        }
        if (!Number.isFinite(stock) || stock < 0) {
            return res.status(400).json({ message: "Stock must be positive" });
        }

        const { rows } = await pool.query(`INSERT INTO products 
            (supplier_id, name, price, stock) 
            values($1, $2, $3, $4) RETURNING id;`
            , [supplier_id, name, price, stock]);

        res.status(201).json({ message: "Product added", id: rows[0].id });
    }
    catch (error) {
        next(error);
    }
});

app.delete("/products/:id", async (req, res, next) => {
    try {
        let id = parseInt(req.params.id);

        const result = await pool.query(`DELETE FROM products WHERE id = $1`, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Product doesn't exist" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    }
    catch (error) {
        next(error);
    }
});

app.put("/products/:id", async (req, res, next) => {
    try {
        let id = parseInt(req.params.id);
        let { supplier_id, name, price, stock } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({ message: "Product name can't be empty" });
        }
        if (!Number.isFinite(supplier_id) || supplier_id <= 0) {
            return res.status(400).json({ message: "Supplier id must be a positive value" });
        }
        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ message: "Price must be a positive value" });
        }
        if (!Number.isFinite(stock) || stock < 0) {
            return res.status(400).json({ message: "Stock must be a positive value" });
        }

        const result = await pool.query(`UPDATE products SET
            supplier_id = $1, name = $2, price = $3, stock = $4 
            WHERE id = $5`, [supplier_id, name, price, stock, id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Product doesn't exist" });
        }

        res.status(200).json({ message: "Product updated" });
    }
    catch (error) {
        next(error);
    }
});

// 3 - crud ops for suppliers

app.post("/suppliers", async (req, res, next) => {
    try {
        let { name, contact_number } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({ message: "Supplier name can't be empty" });
        }
        if (!contact_number || contact_number.trim() === "") {
            return res.status(400).json({ message: "Contact number can't be empty" });
        }

        let { rows } = await pool.query(`INSERT INTO suppliers(name, contact_number)
        values($1, $2) RETURNING id`, [name, contact_number]);

        res.status(201).json({ message: "Supplier was registered successfully", id: rows[0].id });
    }
    catch (error) {
        next(error);
    }
});

app.get("/suppliers", async (req, res, next) => {
    try {
        let { rows } = await pool.query(`SELECT * FROM suppliers;`);

        res.status(200).json(rows);
    }
    catch (error) {
        next(error);
    }
})

app.put("/suppliers/:id", async (req, res, next) => {
    try {
        let id = parseInt(req.params.id);
        let { name, contact_number } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({ message: "Supplier name can't be empty" });
        }
        if (!contact_number || contact_number.trim() === "") {
            return res.status(400).json({ message: "Contact number can't be empty" });
        }

        let result = await pool.query(`UPDATE suppliers 
            SET name = $1, contact_number = $2 WHERE id = $3;`
            , [name, contact_number, id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Supplier doesn't exist" });
        }

        res.status(200).json({ message: "Supplier updated successfully" });
    }
    catch (error) {
        next(error);
    }
});

app.delete("/suppliers/:id", async (req, res, next) => {
    try {
        let id = parseInt(req.params.id);

        const result = await pool.query(`DELETE FROM suppliers WHERE id = $1`, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Supplier doesn't exist" });
        }

        res.json({ message: "Supplier deleted successfully" });
    }
    catch (error) {
        next(error);
    }
});

// 4 - crud ops for sales

app.post("/sales", async (req, res, next) => {
    try {
        let { product_id, quantity_sold, sale_date } = req.body;

        if (!Number.isFinite(product_id) || product_id <= 0) {
            return res.status(400).json({ message: "Product id must be positive" });
        }
        if (!Number.isFinite(quantity_sold) || quantity_sold <= 0) {
            return res.status(400).json({ message: "Qunatity sold must be positive" });
        }
        if (sale_date === "" || sale_date > new Date().toISOString().split('T')[0]) //convert to normal date form 
        {
            return res.status(400).json({ message: "Invalid sale date" });
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const productResult = await client.query(
                'SELECT id, stock FROM products WHERE id = $1',
                [product_id]
            );

            if (productResult.rows.length === 0) {
                throw new Error('Product not found');
            }

            const product = productResult.rows[0];
            if (product.stock < quantity_sold) {
                throw new Error('Insufficient stock');
            }

            const saleResult = await client.query(
                'INSERT INTO sales (product_id, quantity_sold, sale_date) VALUES ($1, $2, $3) RETURNING id',
                [product_id, quantity_sold, sale_date]
            );

            await client.query(
                'UPDATE products SET stock = stock - $1 WHERE id = $2',
                [quantity_sold, product_id]
            );

            await client.query('COMMIT');
            res.status(201).json({ message: "Sale added successfully", id: saleResult.rows[0].id });
        }
        catch (error) {

            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }

    }
    catch (error) {
        next(error);
    }
});

app.get("/sales", async (req, res, next) => {
    try {
        const { rows } = await pool.query("SELECT * FROM sales;");
        res.status(200).json(rows);
    }
    catch (error) {
        next(error);
    }
});

app.get("/sales/product/:id", async (req, res, next) => {
    try {
        let id = parseInt(req.params.id);

        if (!Number.isFinite(id) || id <= 0) {
            return res.status(400).json({ message: "Product id must be positive" });
        }

        let { rows } = await pool.query(`SELECT * FROM sales WHERE product_id = $1;`, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Product made no sales" });
        }

        res.status(200).json({ message: "Sales returned successfully", rows });
    }
    catch (error) {
        next(error);
    }
});

// 5 - is solved in .sql file
// 6 to 8 - is all handled within the previous endpoints
// 9 - is handeled in the .sql file
// 10 - is handled in .sql file
// 11 - is handled in the .sql file 
// 12 - is handled in the .sql file 
// 13 - is handled in the .sql file
// 14 - is handled in the .sql file
// 15 - is handled in the .sql file
// 16 - is handled in the .sql file

app.use((error, req, res, next) => {
    console.log(error);

    res.status(error.status || 500).json({
        message: error.status ? error.message : 'Internal server error'
    });

});

app.listen(3000, () => {
    console.log("running http://localhost:3000");
});