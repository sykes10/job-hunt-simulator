import {
  type DocumentationPage,
  documentationPageSchema,
} from '@/content/schemas/documentation-page.schema'

export const documentationPages: DocumentationPage[] = documentationPageSchema
  .array()
  .parse([
    {
      id: 'doc-select-basics',
      title: 'SELECT basics',
      body: 'SELECT column_a, column_b FROM table_name; picks specific columns out of a table. Use SELECT * to return every column, though naming the columns you need is usually clearer.',
    },
    {
      id: 'doc-where-filtering',
      title: 'Filtering with WHERE',
      body: "WHERE narrows a query down to rows that match a condition, e.g. WHERE status = 'submitted'. Combine conditions with AND / OR, and use parentheses when mixing the two.",
    },
    {
      id: 'doc-joins',
      title: 'Combining tables with JOIN',
      body: 'JOIN combines rows from two tables based on a related column, e.g. FROM applications JOIN jobs ON applications.job_id = jobs.id. Rows without a match are dropped unless you use a LEFT JOIN.',
    },
  ])
