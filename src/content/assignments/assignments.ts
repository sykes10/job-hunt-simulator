import {
  type SqlChallenge,
  sqlChallengeSchema,
} from '@/content/schemas/sql-challenge.schema'

export const assignments: SqlChallenge[] = sqlChallengeSchema.array().parse([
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
])
