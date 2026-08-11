import {
  type SqlChallenge,
  sqlChallengeSchema,
} from '@/content/schemas/sql-challenge.schema'

export const assignments: SqlChallenge[] = sqlChallengeSchema.array().parse([
  {
    id: 'assign-intern-1',
    title: 'Hooli: In-Stock Products Under Budget',
    instructions:
      "Hooli's ops team wants a quick list of affordable inventory. Write a " +
      'query that returns the name and price of every in-stock product ' +
      'priced at $50 or less, sorted by price from lowest to highest.',
    hints: [
      'You only need one table here — filter its rows down to the ones that matter, then sort what is left.',
      'Two conditions need to both be true: the product is in stock, and its price is $50 or less.',
      'Structure: SELECT the name and price FROM products WHERE in_stock is true AND price is at most 50, ORDER BY price ascending.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE products (
          id INTEGER,
          name VARCHAR,
          category VARCHAR,
          price DECIMAL(10, 2),
          in_stock BOOLEAN
        );
      `,
      seedSql: `
        INSERT INTO products (id, name, category, price, in_stock) VALUES
          (1, 'Widget', 'Hardware', 12.50, true),
          (2, 'Gadget', 'Hardware', 45.00, true),
          (3, 'Gizmo', 'Hardware', 99.99, true),
          (4, 'Doohickey', 'Software', 30.00, false),
          (5, 'Thingamajig', 'Hardware', 5.25, true);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT name, price
        FROM products
        WHERE in_stock = true AND price <= 50
        ORDER BY price ASC
      `,
      orderedResults: true,
    },
  },
  {
    id: 'assign-intern-select',
    title: 'Hooli: Full Product Listing',
    instructions:
      "Hooli's onboarding docs need a plain list of every product Hooli " +
      "carries. Write a query that returns every product's name and " +
      'category, sorted alphabetically by name.',
    hints: [
      'No filtering needed here — every row in the table belongs in the result.',
      'Pick just the two columns asked for, and sort the result.',
      'Structure: SELECT name, category FROM products ORDER BY name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE products (
          id INTEGER,
          name VARCHAR,
          category VARCHAR,
          price DECIMAL(10, 2),
          in_stock BOOLEAN
        );
      `,
      seedSql: `
        INSERT INTO products (id, name, category, price, in_stock) VALUES
          (1, 'Widget', 'Hardware', 12.50, true),
          (2, 'Gadget', 'Hardware', 45.00, true),
          (3, 'Gizmo', 'Hardware', 99.99, true),
          (4, 'Doohickey', 'Software', 30.00, false),
          (5, 'Thingamajig', 'Hardware', 5.25, true);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT name, category
        FROM products
        ORDER BY name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['select-basics'],
    },
  },
  {
    id: 'assign-intern-distinct',
    title: 'Hooli: Which Categories Do We Carry?',
    instructions:
      "Hooli's catalog team wants to know which categories exist at all, " +
      'without repeats. Write a query that returns each distinct product ' +
      'category, sorted alphabetically.',
    hints: [
      'Several products can share the same category — you want each category to appear only once in the result.',
      'DISTINCT removes duplicate rows from a result set.',
      'Structure: SELECT DISTINCT category FROM products ORDER BY category ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE products (
          id INTEGER,
          name VARCHAR,
          category VARCHAR,
          price DECIMAL(10, 2),
          in_stock BOOLEAN
        );
      `,
      seedSql: `
        INSERT INTO products (id, name, category, price, in_stock) VALUES
          (1, 'Widget', 'Hardware', 12.50, true),
          (2, 'Gadget', 'Hardware', 45.00, true),
          (3, 'Gizmo', 'Hardware', 99.99, true),
          (4, 'Doohickey', 'Software', 30.00, false),
          (5, 'Thingamajig', 'Hardware', 5.25, true);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT DISTINCT category
        FROM products
        ORDER BY category ASC
      `,
      orderedResults: true,
      requiredConcepts: ['distinct'],
    },
  },
  {
    id: 'assign-intern-pattern-filters',
    title: 'Hooli: Mid-Range Products With "i" in the Name',
    instructions:
      "Hooli's ops team wants Hardware or Software products priced between " +
      "$10 and $50 whose name contains the letter 'i'. Write a query that " +
      'returns the name and price of every such product, sorted by price ' +
      'from lowest to highest.',
    hints: [
      "LIKE with a wildcard ('%i%') finds names containing a letter anywhere in the string. BETWEEN checks a range, and IN checks a fixed list of allowed values.",
      'All three conditions need to hold at once: the name pattern, the price range, and the category being one of the two allowed values.',
      "Structure: SELECT name, price FROM products WHERE name LIKE '%i%' AND price BETWEEN 10 AND 50 AND category IN ('Hardware', 'Software'), ORDER BY price ascending.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE products (
          id INTEGER,
          name VARCHAR,
          category VARCHAR,
          price DECIMAL(10, 2),
          in_stock BOOLEAN
        );
      `,
      seedSql: `
        INSERT INTO products (id, name, category, price, in_stock) VALUES
          (1, 'Widget', 'Hardware', 12.50, true),
          (2, 'Gadget', 'Hardware', 45.00, true),
          (3, 'Gizmo', 'Hardware', 99.99, true),
          (4, 'Doohickey', 'Software', 30.00, false),
          (5, 'Thingamajig', 'Hardware', 5.25, true),
          (6, 'Widget Mini', 'Accessories', 25.00, true);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT name, price
        FROM products
        WHERE name LIKE '%i%'
          AND price BETWEEN 10 AND 50
          AND category IN ('Hardware', 'Software')
        ORDER BY price ASC
      `,
      orderedResults: true,
      requiredConcepts: ['pattern-filters'],
    },
  },
  {
    id: 'assign-intern-null-handling',
    title: 'Hooli: Products Never Restocked',
    instructions:
      "Hooli's warehouse team needs to know which products have never been " +
      'restocked. Write a query that returns the name and category of ' +
      'every product with no restock date on file, sorted alphabetically ' +
      'by name.',
    hints: [
      "A product that's never been restocked has no value at all in its restock-date column, rather than some placeholder value.",
      'Use IS NULL to check for a missing value — `= NULL` never matches anything in SQL.',
      'Structure: SELECT name, category FROM products WHERE last_restocked IS NULL ORDER BY name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE products (
          id INTEGER,
          name VARCHAR,
          category VARCHAR,
          price DECIMAL(10, 2),
          last_restocked DATE
        );
      `,
      seedSql: `
        INSERT INTO products (id, name, category, price, last_restocked) VALUES
          (1, 'Widget', 'Hardware', 12.50, '2026-01-15'),
          (2, 'Gadget', 'Hardware', 45.00, NULL),
          (3, 'Gizmo', 'Hardware', 99.99, '2026-03-02'),
          (4, 'Doohickey', 'Software', 30.00, NULL),
          (5, 'Thingamajig', 'Hardware', 5.25, '2025-11-20');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT name, category
        FROM products
        WHERE last_restocked IS NULL
        ORDER BY name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['null-handling'],
    },
  },
  {
    id: 'assign-1',
    title: 'Initech: Top Customers by Completed Orders',
    instructions:
      "Initech's sales team wants a report of completed-order revenue per customer. " +
      "Write a query that returns each customer's name and the total amount of their " +
      "'completed' orders, for customers with at least one completed order, sorted by " +
      'total amount from highest to lowest.',
    hints: [
      "You'll need data from both the `customers` and `orders` tables — think about how to connect them using the id that appears in both.",
      "Filter down to orders where the status is 'completed' before totaling — then group what's left by customer so you can add up each customer's order amounts.",
      'Structure: a JOIN between customers and orders, a filter that keeps only completed orders, GROUP BY the customer, SUM the order amounts, and ORDER BY that total from highest to lowest.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR,
          region VARCHAR
        );
        CREATE TABLE orders (
          id INTEGER,
          customer_id INTEGER,
          amount DECIMAL(10, 2),
          status VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name, region) VALUES
          (1, 'Acme Corp', 'West'),
          (2, 'Globex Inc', 'East'),
          (3, 'Soylent LLC', 'West');
        INSERT INTO orders (id, customer_id, amount, status) VALUES
          (101, 1, 250.00, 'completed'),
          (102, 1, 75.50, 'completed'),
          (103, 1, 40.00, 'cancelled'),
          (104, 2, 500.00, 'completed'),
          (105, 3, 120.00, 'pending');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT c.name AS customer_name, SUM(o.amount) AS total_amount
        FROM customers c
        JOIN orders o ON o.customer_id = c.id
        WHERE o.status = 'completed'
        GROUP BY c.name
        ORDER BY total_amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['join', 'group-by', 'aggregate'],
    },
  },
  {
    id: 'assign-junior-left-join',
    title: 'Initech: Order Counts, Including Customers With None',
    instructions:
      "Initech's account team wants every customer's order count — even " +
      'customers who have never placed an order. Write a query that ' +
      "returns each customer's name and their total number of orders, " +
      'including customers with zero, sorted by order count from highest ' +
      'to lowest, then by name for ties.',
    hints: [
      'A regular JOIN drops customers with no matching orders — you need every customer to appear even when there is nothing to match on the orders side.',
      'LEFT JOIN keeps every row from the left (customers) table, filling in NULLs for unmatched columns on the right (orders) side. COUNT on the joined id column ignores those NULLs automatically.',
      'Structure: SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name ORDER BY the count descending, then name ascending.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR
        );
        CREATE TABLE orders (
          id INTEGER,
          customer_id INTEGER,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name) VALUES
          (1, 'Acme Corp'),
          (2, 'Globex Inc'),
          (3, 'Soylent LLC'),
          (4, 'Initrode');
        INSERT INTO orders (id, customer_id, amount) VALUES
          (101, 1, 250.00),
          (102, 1, 75.50),
          (103, 2, 500.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT c.name AS customer_name, COUNT(o.id) AS order_count
        FROM customers c
        LEFT JOIN orders o ON o.customer_id = c.id
        GROUP BY c.name
        ORDER BY order_count DESC, c.name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['left-join', 'aggregate', 'group-by'],
    },
  },
  {
    id: 'assign-junior-having',
    title: 'Initech: Repeat Completed Customers',
    instructions:
      "Initech's sales team wants to know which customers have completed " +
      'more than one order. Write a query that returns the name and ' +
      'completed-order count for every customer with more than one ' +
      "'completed' order, sorted alphabetically by name.",
    hints: [
      'Start the same way as counting completed orders per customer — join, filter to completed, group by customer.',
      'WHERE filters rows before grouping; to filter on the result of an aggregate (like a count), you need a different clause.',
      "Structure: SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status = 'completed' GROUP BY c.name HAVING COUNT(*) > 1 ORDER BY c.name ASC.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR
        );
        CREATE TABLE orders (
          id INTEGER,
          customer_id INTEGER,
          amount DECIMAL(10, 2),
          status VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name) VALUES
          (1, 'Acme Corp'),
          (2, 'Globex Inc'),
          (3, 'Soylent LLC');
        INSERT INTO orders (id, customer_id, amount, status) VALUES
          (101, 1, 250.00, 'completed'),
          (102, 1, 75.50, 'completed'),
          (103, 1, 40.00, 'cancelled'),
          (104, 2, 500.00, 'completed'),
          (105, 3, 120.00, 'completed'),
          (106, 3, 80.00, 'completed');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT c.name AS customer_name, COUNT(*) AS completed_orders
        FROM customers c
        JOIN orders o ON o.customer_id = c.id
        WHERE o.status = 'completed'
        GROUP BY c.name
        HAVING COUNT(*) > 1
        ORDER BY c.name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['having', 'group-by', 'aggregate', 'join'],
    },
  },
  {
    id: 'assign-junior-case',
    title: 'Initech: Labeling Big and Small Orders',
    instructions:
      "Initech's sales team wants orders flagged by size. Write a query " +
      "that returns each order's customer name, amount, and a label of " +
      "'Big' for orders of $200 or more and 'Small' for orders under " +
      '$200, sorted by amount from highest to lowest.',
    hints: [
      "You're not filtering any rows out here — every order gets a label, so no WHERE clause is needed.",
      'CASE WHEN ... THEN ... ELSE ... END lets you compute a value that depends on a condition, right inside a SELECT list.',
      "Structure: SELECT customer_name, amount, CASE WHEN amount >= 200 THEN 'Big' ELSE 'Small' END AS order_size FROM orders ORDER BY amount DESC.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount) VALUES
          (101, 'Acme Corp', 250.00),
          (102, 'Globex Inc', 50.00),
          (103, 'Soylent LLC', 400.00),
          (104, 'Initrode', 150.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_name, amount,
          CASE WHEN amount >= 200 THEN 'Big' ELSE 'Small' END AS order_size
        FROM orders
        ORDER BY amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['case-simple'],
    },
  },
  {
    id: 'assign-mid-1',
    title: 'Umbrella Corp: Above-Average Orders',
    instructions:
      "Umbrella's finance team wants to flag big spenders. Write a query " +
      'that returns the customer name and amount for every order whose ' +
      'amount is greater than the average order amount across all orders.',
    hints: [
      'You need two things from the same table: the average order amount, and the individual orders bigger than it.',
      'A subquery in the WHERE clause can compute the average on the fly — compare each row against `(SELECT AVG(amount) FROM orders)`.',
      'Structure: SELECT customer_name, amount FROM orders WHERE amount > (SELECT AVG(amount) FROM orders), ORDER BY amount from highest to lowest.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount) VALUES
          (101, 'Acme Corp', 200.00),
          (102, 'Globex Inc', 50.00),
          (103, 'Soylent LLC', 400.00),
          (104, 'Acme Corp', 75.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_name, amount
        FROM orders
        WHERE amount > (SELECT AVG(amount) FROM orders)
        ORDER BY amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['subquery'],
    },
  },
  {
    id: 'assign-mid-correlated-subquery',
    title: "Umbrella Corp: Above Each Customer's Own Average",
    instructions:
      "Umbrella's finance team wants big orders relative to each " +
      "customer's own typical spend, not the company-wide average. Write " +
      "a query that returns every order's customer name and amount where " +
      "the amount is greater than that same customer's average order " +
      'amount, sorted by customer name, then amount from highest to ' +
      'lowest.',
    hints: [
      'This is like the company-wide average query, but the average needs to be computed separately for each customer.',
      "A correlated subquery references the outer query's row inside its own WHERE clause — here, matching the subquery's customer_name to the outer row's customer_name.",
      'Structure: SELECT o1.customer_name, o1.amount FROM orders o1 WHERE o1.amount > (SELECT AVG(o2.amount) FROM orders o2 WHERE o2.customer_name = o1.customer_name) ORDER BY o1.customer_name ASC, o1.amount DESC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount) VALUES
          (101, 'Acme Corp', 200.00),
          (102, 'Acme Corp', 100.00),
          (103, 'Acme Corp', 300.00),
          (104, 'Globex Inc', 50.00),
          (105, 'Globex Inc', 150.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT o1.customer_name, o1.amount
        FROM orders o1
        WHERE o1.amount > (
          SELECT AVG(o2.amount) FROM orders o2 WHERE o2.customer_name = o1.customer_name
        )
        ORDER BY o1.customer_name ASC, o1.amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['correlated-subquery'],
    },
  },
  {
    id: 'assign-mid-exists',
    title: 'Umbrella Corp: Customers With a Big Order',
    instructions:
      "Umbrella's sales team wants to know which customers have placed at " +
      'least one order over $300. Write a query that returns the name of ' +
      'every customer with at least one such order, sorted alphabetically.',
    hints: [
      "You don't need the order details themselves — just whether a qualifying order exists for each customer.",
      'EXISTS checks whether a subquery returns any rows at all, without caring how many — often more efficient than joining and deduplicating.',
      'Structure: SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.amount > 300) ORDER BY c.name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR
        );
        CREATE TABLE orders (
          id INTEGER,
          customer_id INTEGER,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name) VALUES
          (1, 'Acme Corp'),
          (2, 'Globex Inc'),
          (3, 'Soylent LLC');
        INSERT INTO orders (id, customer_id, amount) VALUES
          (101, 1, 150.00),
          (102, 1, 350.00),
          (103, 2, 200.00),
          (104, 3, 500.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT c.name AS customer_name
        FROM customers c
        WHERE EXISTS (
          SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.amount > 300
        )
        ORDER BY c.name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['exists'],
    },
  },
  {
    id: 'assign-mid-in-subquery',
    title: 'Umbrella Corp: Orders From West-Region Customers',
    instructions:
      "Umbrella's logistics team wants every order placed by a customer " +
      "in the 'West' region. Write a query that first finds the ids of " +
      'West-region customers, then returns the customer id and amount of ' +
      'every order placed by one of them, sorted by amount from highest ' +
      'to lowest.',
    hints: [
      'You need customer region, which lives on the customers table, but you want to return rows from orders.',
      'IN with a subquery checks whether a column matches any value returned by that subquery — here, the ids of West-region customers.',
      "Structure: SELECT customer_id, amount FROM orders WHERE customer_id IN (SELECT id FROM customers WHERE region = 'West') ORDER BY amount DESC.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR,
          region VARCHAR
        );
        CREATE TABLE orders (
          id INTEGER,
          customer_id INTEGER,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name, region) VALUES
          (1, 'Acme Corp', 'West'),
          (2, 'Globex Inc', 'East'),
          (3, 'Soylent LLC', 'West');
        INSERT INTO orders (id, customer_id, amount) VALUES
          (101, 1, 120.00),
          (102, 2, 80.00),
          (103, 3, 200.00),
          (104, 1, 60.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_id, amount
        FROM orders
        WHERE customer_id IN (SELECT id FROM customers WHERE region = 'West')
        ORDER BY amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['in-subquery'],
    },
  },
  {
    id: 'assign-mid-union',
    title: 'Umbrella Corp: Every Company We Do Business With',
    instructions:
      "Umbrella's finance team wants a single deduplicated list of every " +
      'company they do business with, whether as a customer or a vendor. ' +
      'Write a query that returns each distinct company name found in ' +
      'either the customers or vendors table, sorted alphabetically.',
    hints: [
      'You need to combine rows from two separate tables with the same shape into one result.',
      'UNION combines two result sets and removes duplicate rows (UNION ALL would keep duplicates).',
      'Structure: SELECT name FROM customers UNION SELECT name FROM vendors, then ORDER BY name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR
        );
        CREATE TABLE vendors (
          id INTEGER,
          name VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name) VALUES
          (1, 'Acme Corp'),
          (2, 'Globex Inc');
        INSERT INTO vendors (id, name) VALUES
          (1, 'Stark Supplies'),
          (2, 'Acme Corp');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT name FROM customers
        UNION
        SELECT name FROM vendors
        ORDER BY name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['union'],
    },
  },
  {
    id: 'assign-mid-set-ops',
    title: 'Umbrella Corp: Customers Who Ordered in Both January and February',
    instructions:
      "Umbrella's retention team wants customers who placed an order in " +
      'both January and February. Write a query that returns the name of ' +
      'every customer present in both months, sorted alphabetically.',
    hints: [
      'You have two lists of customer names — one per month — and want only the names that appear in both.',
      'INTERSECT returns only the rows that appear in both of two result sets.',
      'Structure: SELECT customer_name FROM january_orders INTERSECT SELECT customer_name FROM february_orders, then ORDER BY customer_name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE january_orders (
          customer_name VARCHAR
        );
        CREATE TABLE february_orders (
          customer_name VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO january_orders (customer_name) VALUES
          ('Acme Corp'), ('Globex Inc'), ('Soylent LLC');
        INSERT INTO february_orders (customer_name) VALUES
          ('Globex Inc'), ('Soylent LLC'), ('Initrode');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_name FROM january_orders
        INTERSECT
        SELECT customer_name FROM february_orders
        ORDER BY customer_name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['set-operations'],
    },
  },
  {
    id: 'assign-mid-self-join',
    title: 'Umbrella Corp: Employees and Their Managers',
    instructions:
      "Umbrella's HR team wants an org chart listing. Write a query that " +
      "returns every employee's name alongside their manager's name " +
      '(top-level employees with no manager are omitted), sorted ' +
      'alphabetically by employee name.',
    hints: [
      'Manager information lives in the same table as the employees themselves — each employee row just points at another row in that same table via a manager id.',
      'A self-join joins a table to itself, using two different aliases so you can refer to "the employee" and "the manager" separately even though both come from the same table.',
      'Structure: SELECT e.name, m.name FROM employees e JOIN employees m ON e.manager_id = m.id ORDER BY e.name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE employees (
          id INTEGER,
          name VARCHAR,
          manager_id INTEGER
        );
      `,
      seedSql: `
        INSERT INTO employees (id, name, manager_id) VALUES
          (1, 'Eve', NULL),
          (2, 'Bob', 1),
          (3, 'Carol', 1),
          (4, 'Dave', 2);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT e.name AS employee_name, m.name AS manager_name
        FROM employees e
        JOIN employees m ON e.manager_id = m.id
        ORDER BY e.name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['self-join'],
    },
  },
  {
    id: 'assign-mid-string-functions',
    title: 'Umbrella Corp: Customer Names and Email Domains',
    instructions:
      "Umbrella's IT team wants a cleaned-up customer contact list. Write " +
      "a query that returns each customer's name in uppercase alongside " +
      'the domain portion of their contact email, sorted alphabetically ' +
      'by the original customer name.',
    hints: [
      'You need two transformations: uppercasing one column, and pulling out part of another.',
      "UPPER() uppercases text. SPLIT_PART(text, delimiter, index) splits a string on a delimiter and returns the piece at that position — the domain is everything after the '@'.",
      "Structure: SELECT UPPER(name), SPLIT_PART(contact_email, '@', 2) FROM customers ORDER BY name ASC.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE customers (
          id INTEGER,
          name VARCHAR,
          contact_email VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO customers (id, name, contact_email) VALUES
          (1, 'Acme Corp', 'buyer@acme.example'),
          (2, 'Globex Inc', 'purchasing@globex.example');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT UPPER(name) AS customer_name, SPLIT_PART(contact_email, '@', 2) AS email_domain
        FROM customers
        ORDER BY name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['string-functions'],
    },
  },
  {
    id: 'assign-mid-date-functions',
    title: 'Umbrella Corp: Monthly Order Totals',
    instructions:
      "Umbrella's finance team wants total order amount by month. Write " +
      'a query that returns the month number and total order amount for ' +
      'each month that has orders, sorted by month ascending.',
    hints: [
      'Order dates carry more detail than you need here — you want to group by just the month portion of the date.',
      'EXTRACT(MONTH FROM date_column) pulls the month number out of a date.',
      'Structure: SELECT EXTRACT(MONTH FROM order_date), SUM(amount) FROM orders GROUP BY EXTRACT(MONTH FROM order_date) ORDER BY the month ascending.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2),
          order_date DATE
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount, order_date) VALUES
          (101, 'Acme Corp', 200.00, '2026-01-15'),
          (102, 'Globex Inc', 150.00, '2026-02-10'),
          (103, 'Soylent LLC', 300.00, '2026-01-25'),
          (104, 'Initrode', 80.00, '2026-03-05');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT EXTRACT(MONTH FROM order_date) AS order_month, SUM(amount) AS total_amount
        FROM orders
        GROUP BY EXTRACT(MONTH FROM order_date)
        ORDER BY order_month ASC
      `,
      orderedResults: true,
      requiredConcepts: ['date-functions', 'group-by', 'aggregate'],
    },
  },
  {
    id: 'assign-senior-1',
    title: 'Cyberdyne Systems: Top Region by Revenue',
    instructions:
      "Cyberdyne's ops team wants to know which sales region is generating " +
      'the most revenue. Write a query using a CTE to first total order ' +
      'amounts by region, then return every region and its total, sorted ' +
      'from highest to lowest revenue.',
    hints: [
      'A CTE (a WITH clause) lets you name an intermediate result — like a per-region total — and then query it as if it were its own table.',
      'Build the CTE first: group orders by region and sum the amount for each. Then select from that CTE in the main query and sort by the total.',
      'Structure: WITH region_totals AS (SELECT region, SUM(amount) AS total_amount FROM orders GROUP BY region) SELECT region, total_amount FROM region_totals ORDER BY total_amount DESC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, amount) VALUES
          (1, 'West', 120.00),
          (2, 'East', 300.00),
          (3, 'West', 80.00),
          (4, 'North', 50.00),
          (5, 'East', 200.00),
          (6, 'North', 400.00);
      `,
    },
    validation: {
      expectedQuery: `
        WITH region_totals AS (
          SELECT region, SUM(amount) AS total_amount
          FROM orders
          GROUP BY region
        )
        SELECT region, total_amount
        FROM region_totals
        ORDER BY total_amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['cte'],
    },
  },
  {
    id: 'assign-senior-multi-cte',
    title: "Cyberdyne Systems: Each Region's Share of Revenue",
    instructions:
      "Cyberdyne's finance team wants each region's share of total " +
      'revenue. Write a query using two CTEs — one totaling order ' +
      'amounts by region, another totaling all orders company-wide — ' +
      'then return each region with its percentage of the grand total ' +
      '(rounded to 1 decimal place), sorted from highest to lowest ' +
      'percentage.',
    hints: [
      'You need two different totals here: one per region, and one across every order. A second CTE can compute the second total, referencing nothing but the base table.',
      'CTEs can be chained — a later part of the query can use an earlier CTE, and a query can select from multiple CTEs at once (here, without needing to join on any shared column).',
      'Structure: WITH region_totals AS (...), grand_total AS (SELECT SUM(amount) AS total FROM orders) SELECT region, ROUND(total_amount * 100.0 / total, 1) FROM region_totals, grand_total ORDER BY the percentage descending.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, amount) VALUES
          (1, 'West', 120.00),
          (2, 'East', 300.00),
          (3, 'West', 80.00),
          (4, 'North', 50.00),
          (5, 'East', 200.00),
          (6, 'North', 400.00);
      `,
    },
    validation: {
      expectedQuery: `
        WITH region_totals AS (
          SELECT region, SUM(amount) AS total_amount
          FROM orders
          GROUP BY region
        ),
        grand_total AS (
          SELECT SUM(amount) AS total FROM orders
        )
        SELECT region_totals.region,
          ROUND(region_totals.total_amount * 100.0 / grand_total.total, 1) AS pct_of_total
        FROM region_totals, grand_total
        ORDER BY pct_of_total DESC
      `,
      orderedResults: true,
      requiredConcepts: ['multi-cte', 'cte'],
    },
  },
  {
    id: 'assign-senior-recursive-cte',
    title: 'Cyberdyne Systems: Org Chart Depth',
    instructions:
      "Cyberdyne's HR system needs each employee's depth in the org " +
      'chart, where the top-level employee (no manager) is depth 0. ' +
      "Write a recursive CTE that computes each employee's name and " +
      'depth, sorted by depth ascending, then name ascending.',
    hints: [
      "A regular CTE can't reference itself, but a recursive one can — it starts from a base case (the top of the hierarchy) and repeatedly joins back to itself to walk down a level at a time.",
      'The base case selects employees with no manager at depth 0; the recursive case joins employees to the CTE on manager_id = id, adding 1 to the depth each time.',
      'Structure: WITH RECURSIVE org_chart AS (SELECT id, name, manager_id, 0 AS depth FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, e.manager_id, org_chart.depth + 1 FROM employees e JOIN org_chart ON e.manager_id = org_chart.id) SELECT name, depth FROM org_chart ORDER BY depth ASC, name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE employees (
          id INTEGER,
          name VARCHAR,
          manager_id INTEGER
        );
      `,
      seedSql: `
        INSERT INTO employees (id, name, manager_id) VALUES
          (1, 'Miles Dyson', NULL),
          (2, 'Sarah Connor', 1),
          (3, 'Kyle Reese', 2),
          (4, 'John Connor', 2),
          (5, 'T-800', 3);
      `,
    },
    validation: {
      expectedQuery: `
        WITH RECURSIVE org_chart AS (
          SELECT id, name, manager_id, 0 AS depth
          FROM employees
          WHERE manager_id IS NULL
          UNION ALL
          SELECT e.id, e.name, e.manager_id, org_chart.depth + 1
          FROM employees e
          JOIN org_chart ON e.manager_id = org_chart.id
        )
        SELECT name, depth
        FROM org_chart
        ORDER BY depth ASC, name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['recursive-cte'],
    },
  },
  {
    id: 'assign-senior-coalesce-nullif',
    title: 'Cyberdyne Systems: Net Amount After Discount',
    instructions:
      "Cyberdyne's billing team wants each order's net amount after " +
      'discount, treating orders with no recorded discount as a $0 ' +
      'discount. Write a query that returns region, amount, and ' +
      'net_amount (amount minus discount), sorted by net_amount from ' +
      'highest to lowest.',
    hints: [
      'Some orders have no discount recorded at all — subtracting a missing value directly would make the whole result missing too.',
      'COALESCE(value, fallback) returns the first non-NULL argument, letting you substitute a default for a missing discount.',
      'Structure: SELECT region, amount, amount - COALESCE(discount, 0) AS net_amount FROM orders ORDER BY net_amount DESC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          amount DECIMAL(10, 2),
          discount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, amount, discount) VALUES
          (1, 'West', 120.00, 10.00),
          (2, 'East', 300.00, NULL),
          (3, 'West', 80.00, NULL),
          (4, 'North', 50.00, 5.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT region, amount, amount - COALESCE(discount, 0) AS net_amount
        FROM orders
        ORDER BY net_amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['coalesce-nullif'],
    },
  },
  {
    id: 'assign-senior-derived-table',
    title: 'Cyberdyne Systems: Highest Order Per Region',
    instructions:
      "Cyberdyne's ops team wants the single highest order amount in " +
      'each region. Write a query using a derived table (a subquery in ' +
      "the FROM clause) that computes each region's max order amount, " +
      'then returns region and max_amount, sorted by max_amount from ' +
      'highest to lowest.',
    hints: [
      'A subquery can appear in the FROM clause too, not just in WHERE — it gets computed first and queried as if it were a real table.',
      'Compute the per-region maximum in the inner query, and give the derived table an alias so the outer query can select from it.',
      'Structure: SELECT region_max.region, region_max.max_amount FROM (SELECT region, MAX(amount) AS max_amount FROM orders GROUP BY region) AS region_max ORDER BY region_max.max_amount DESC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, amount) VALUES
          (1, 'West', 120.00),
          (2, 'East', 300.00),
          (3, 'West', 80.00),
          (4, 'North', 50.00),
          (5, 'East', 200.00),
          (6, 'North', 400.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT region_max.region, region_max.max_amount
        FROM (
          SELECT region, MAX(amount) AS max_amount
          FROM orders
          GROUP BY region
        ) AS region_max
        ORDER BY region_max.max_amount DESC
      `,
      orderedResults: true,
      requiredConcepts: ['derived-table'],
    },
  },
  {
    id: 'assign-senior-pivot',
    title: 'Cyberdyne Systems: Order Status Breakdown by Region',
    instructions:
      "Cyberdyne's ops team wants a per-region breakdown of order status " +
      'counts as columns. Write a query returning region, a completed ' +
      'count, a pending count, and a cancelled count for each region, ' +
      'sorted alphabetically by region.',
    hints: [
      "You're turning row values (status) into columns — one count per status, per region.",
      "A CASE expression inside SUM() counts only the rows matching a condition: SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END).",
      "Structure: SELECT region, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count, ... (repeat per status) FROM orders GROUP BY region ORDER BY region ASC.",
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          status VARCHAR
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, status) VALUES
          (1, 'West', 'completed'),
          (2, 'West', 'pending'),
          (3, 'East', 'completed'),
          (4, 'East', 'completed'),
          (5, 'North', 'cancelled'),
          (6, 'North', 'completed');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT region,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count
        FROM orders
        GROUP BY region
        ORDER BY region ASC
      `,
      orderedResults: true,
      requiredConcepts: ['case-pivot', 'group-by', 'aggregate'],
    },
  },
  {
    id: 'assign-staff-1',
    title: 'Tyrell Corporation: Top Orders by Region',
    instructions:
      "Tyrell's leadership wants the two highest-value orders in each " +
      'region. Use a CTE with a window function to rank orders within each ' +
      'region by amount, then return only the top two per region as ' +
      'region, customer name, and amount — ordered by region, then rank.',
    hints: [
      'Start with a CTE that ranks orders inside each region by amount — a window function can compute a rank without collapsing the rows the way GROUP BY would.',
      'ROW_NUMBER() OVER (PARTITION BY region ORDER BY amount DESC) numbers each order within its region, starting at 1 for the largest.',
      'Structure: WITH ranked AS (SELECT region, customer_name, amount, ROW_NUMBER() OVER (PARTITION BY region ORDER BY amount DESC) AS rnk FROM orders) SELECT region, customer_name, amount FROM ranked WHERE rnk <= 2 ORDER BY region, rnk.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          region VARCHAR,
          customer_name VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, region, customer_name, amount) VALUES
          (1, 'West', 'Acme Corp', 120.00),
          (2, 'West', 'Soylent LLC', 300.00),
          (3, 'West', 'Wayne Ent', 80.00),
          (4, 'East', 'Globex Inc', 200.00),
          (5, 'East', 'Stark Ltd', 150.00),
          (6, 'East', 'Wonka Co', 500.00),
          (7, 'North', 'Umbrella Corp', 400.00),
          (8, 'North', 'Hooli', 50.00);
      `,
    },
    validation: {
      expectedQuery: `
        WITH ranked AS (
          SELECT
            region,
            customer_name,
            amount,
            ROW_NUMBER() OVER (PARTITION BY region ORDER BY amount DESC) AS rnk
          FROM orders
        )
        SELECT region, customer_name, amount
        FROM ranked
        WHERE rnk <= 2
        ORDER BY region, rnk
      `,
      orderedResults: true,
      requiredConcepts: ['cte', 'window-function'],
    },
  },
  {
    id: 'assign-staff-rank',
    title: 'Tyrell Corporation: Customer Rankings With Ties',
    instructions:
      "Tyrell's sales team wants customers ranked by total order amount, " +
      'with tied amounts sharing the same rank and no gap left in the ' +
      'numbering afterward. Write a query returning customer_name, ' +
      'amount, and an amount_rank column (using DENSE_RANK), sorted by ' +
      'amount descending, then customer_name ascending for ties.',
    hints: [
      'ROW_NUMBER always gives distinct numbers, even for ties — RANK and DENSE_RANK let tied rows share a rank instead.',
      'RANK leaves a gap after a tie (e.g. 1, 1, 3); DENSE_RANK does not (1, 1, 2) — use DENSE_RANK here.',
      'Structure: SELECT customer_name, amount, DENSE_RANK() OVER (ORDER BY amount DESC) AS amount_rank FROM orders ORDER BY amount DESC, customer_name ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount) VALUES
          (1, 'Acme Corp', 300.00),
          (2, 'Globex Inc', 300.00),
          (3, 'Soylent LLC', 200.00),
          (4, 'Wayne Ent', 100.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_name, amount,
          DENSE_RANK() OVER (ORDER BY amount DESC) AS amount_rank
        FROM orders
        ORDER BY amount DESC, customer_name ASC
      `,
      orderedResults: true,
      requiredConcepts: ['rank-dense-rank', 'window-function'],
    },
  },
  {
    id: 'assign-staff-lag-lead',
    title: "Tyrell Corporation: Change From Each Customer's Previous Order",
    instructions:
      "Tyrell's account managers want to see how each customer's order " +
      'amount changed from their previous order. Write a query returning ' +
      'customer_name, order_date, amount, and change_from_previous ' +
      "(amount minus that same customer's previous order amount, NULL " +
      "for a customer's first order), sorted by customer_name then " +
      'order_date.',
    hints: [
      "You need each order compared to that same customer's prior order — not the row before it in the whole table.",
      'LAG(column) OVER (PARTITION BY ... ORDER BY ...) looks back one row within each partition, returning NULL when there is no previous row.',
      'Structure: SELECT customer_name, order_date, amount, amount - LAG(amount) OVER (PARTITION BY customer_name ORDER BY order_date) AS change_from_previous FROM orders ORDER BY customer_name ASC, order_date ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          customer_name VARCHAR,
          amount DECIMAL(10, 2),
          order_date DATE
        );
      `,
      seedSql: `
        INSERT INTO orders (id, customer_name, amount, order_date) VALUES
          (1, 'Acme Corp', 100.00, '2026-01-01'),
          (2, 'Acme Corp', 150.00, '2026-02-01'),
          (3, 'Acme Corp', 120.00, '2026-03-01'),
          (4, 'Globex Inc', 200.00, '2026-01-15'),
          (5, 'Globex Inc', 250.00, '2026-02-15');
      `,
    },
    validation: {
      expectedQuery: `
        SELECT customer_name, order_date, amount,
          amount - LAG(amount) OVER (PARTITION BY customer_name ORDER BY order_date) AS change_from_previous
        FROM orders
        ORDER BY customer_name ASC, order_date ASC
      `,
      orderedResults: true,
      requiredConcepts: ['lag-lead', 'window-function'],
    },
  },
  {
    id: 'assign-staff-running-total',
    title: 'Tyrell Corporation: Running Revenue Total',
    instructions:
      "Tyrell's finance team wants a running total of revenue over time. " +
      'Write a query returning order_date, amount, and running_total (the ' +
      'cumulative sum of amount up to and including that row, ordered by ' +
      'date), sorted by order_date ascending.',
    hints: [
      "A running total at each row needs every amount from the start up through that row, not just that row's own amount.",
      'A window frame controls which rows a window function considers — ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW means "from the very first row up to this one.',
      'Structure: SELECT order_date, amount, SUM(amount) OVER (ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total FROM orders ORDER BY order_date ASC.',
    ],
    database: {
      schemaSql: `
        CREATE TABLE orders (
          id INTEGER,
          order_date DATE,
          amount DECIMAL(10, 2)
        );
      `,
      seedSql: `
        INSERT INTO orders (id, order_date, amount) VALUES
          (1, '2026-01-05', 100.00),
          (2, '2026-01-10', 150.00),
          (3, '2026-01-20', 200.00),
          (4, '2026-02-01', 50.00);
      `,
    },
    validation: {
      expectedQuery: `
        SELECT order_date, amount,
          SUM(amount) OVER (ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
        FROM orders
        ORDER BY order_date ASC
      `,
      orderedResults: true,
      requiredConcepts: ['running-total', 'window-function'],
    },
  },
])
