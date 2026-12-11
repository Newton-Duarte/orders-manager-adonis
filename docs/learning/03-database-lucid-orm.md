# Topic — Database and Lucid ORM

## Study objectives
By the end of this stage, you should understand the following concepts:

- Concept	What you should understand
- Database configuration	Connections, drivers and environments
- Migrations	Version-controlled database schema evolution
- Generated schemas	How Lucid v7 generates database-related types
- Models	Active Record and model responsibilities
- Query builder	Filtering, ordering and SQL generation
- Relationships	hasMany, belongsTo and preloading
- Seeders	Populating development data
- Factories	Generating reusable test data
- REPL	Experimenting with models and queries
- Transformers	Controlling data exposed to the frontend
- Database constraints	Protecting data integrity

## 1. What is it?

Lucid ORM is the official database ORM for AdonisJS. It's an Active Record ORM built on top of Knex. It works seamlessly with AdonisJS features like the validator, authentication layer, caching, rate-limiting, and queues. Lucid simplifies database interaction by encapsulating common operations using language-specific objects and classes.

## 2. Why does AdonisJS use it?

AdonisJS uses it to reduce the overhead of managing database data to class-based models, and other features like basic CRUD, migrations and seeders. This makes your code intuitive and type-safe. It's built on top of Knex, so you can express complex SQL queries using a JavaScript API when needed. Lucid supports multiple databases including MySQL, PostgreSQL, Turso, SQLite, and MSSQL.

## Knowledge review — Stage 03 - Database and Lucide ORM

### Question 1
What is Lucid ORM, and how does its Active Record approach differ from the Data Mapper approach?
Answer: Lucid ORM is the official database ORM for AdonisJS. It's built on top of Knex, and it implements the Active Record pattern, where each model class directly wraps a database table and its instances know how to save, update, delete, and query themselves. The core difference between Active Record and Data Mapper comes down to where persistence logic lives: inside the model itself, or in a separate repository/entity manager layer.

### Question 2
What is the relationship between a migration, a database table, a generated schema and a Lucid model?
Answer: A migration is a blueprint and version history of the database, it contains up() and down() instructions that tell AdonisJS how to create or alter tables, indexes, and constraints over time. A database table is the source of truth. Holds the actual rows, indexes and constraints. The generated schema is the TypeScript mirror. It's generated right after migrations run by inspecting the live database tables. A Lucide model inherit all database columns, and adds application-level behavior that the database cannot express, such as relationships, computed getters, query scopes, and lifecycle hooks.

### Question 3
What happens when you run and roll back a migration?
Answer: When we run a migration, the up() method is executed, and the schema.ts is regenerated, ideally the up() method creates or alter a table. When we rollback a migration, the down() method is executed, ideally undoing anything done in the up() method. Lucid tracks execution history using an internal database table (adonis_schema) so every schema change is versioned, repeatable, and reversible.

### Question 4
How does AdonisJS v7 generate and use database/schema.ts?
Answer: It's generated when running or rolling back a migration. Once the database tables are updated, AdonisJS automatically introspects the live database schema and rewrites database/schema.ts so the TypeScript Schema classes stay in sync.

### Question 5
What is the difference between a Lucid model instance and a plain object returned by the database query builder?
Answer: The Lucid model instance is a rich JavaScript class instance with built-in persistence, relationships, and lifecycle hooks, whereas a plain object (returned by db.from('products') or db.query()) is a raw, lightweight key-value record straight from the SQL driver. It's recommended to use Lucide Models by default for standard CRUD, business logic, relationships, validation workflows, and anything that relies on lifecycle hooks or model getters. We can use database query builder for heavy reporting or aggregation queries (SUM, COUNT, GROUP BY across thousands of rows) where we don't need model methods or dirty tracking. Also, performing bulk updates or deletes across thousands of records in one query without loading every row into memory.

### Question 6
How do hasMany and belongsTo relationships work?
Answer: hasMany and belongsTo represent two sides of one-to-many relationship, determined by which database table holds the foreign key. @belongsTo goes on the model whose table holds the foreign key (the child table, e.g., orders, has user_id, so Order belongs to User). @hasMany goes on the model whose primary key is referenced (the parent table, e.g., users has id, so User has many Orders).

### Question 7
What is preloading, and how does it help prevent the N+1 query problem?
Answer: Preloading (eager loading) is the practice of telling Lucid ORM upfront to fetch related records alongside your primary query in a fixed number of batched SQL queries, eliminating the N+1 query problem. The N+1 query problem happens when your code fetches a list of N parent records (1 query) and then loops over each parent to load its related child records one by one (N additional queries).

### Question 8
What is the difference between a seeder and a factory?
Answer: A seeder is a script that orchestrates populating a database (often by calling factories or inserting fixed records). A factory is a blueprint that defines how to generate realistic fake instances of a single model.

### Question 9
Why should database constraints exist even if the application validates incoming data?
Answer: Constraints should exist even if the application validates incoming data because someone can try to do manual SQL queries and bypass the application rules directly in the database. Constraints guarantee that even buggy application code cannot corrupt your core data integrity. Application validation protects the user experience (giving friendly, localized error messages), while database constraints protect data integrity against race conditions, direct SQL access, background scripts, and applications bugs.

### Question 10
How would you represent monetary values in PostgreSQL, and why?
Answer: I would represent monetary value using BIGINT or INTEGER stored in the smallest currency unit (cents), or NUMERIC(precision, scale) when fractional sub-cent precision is required, and never FLOAT or REAL (or PostgreSQL's MONEY type). For a standard Node.js/TypeScript + Lucide ORM application dealing with currencies like BRL (R$) or USD ($), BIGINT in cents is my default choice. Integer addition, subtraction, and multiplication (quantity * unitPrice) are 100% exact in both PostgreSQL and JavaScript, and also pg maps INTEGER directly to a TypeScript number (or BIGINT to string/number depending on parser config), so our Lucid models work cleanly without wrapping every calculation in a new Decimal(...).

### Question 11
Why should an order item preserve the product price at the time of purchase?
Answer: Because the product price can change in the future, the order should maintain the product's price at the time of purchase.

### Question 12
What happens to historical orders if a related product is deleted?
Answer: The Order can show an OrderItem with an undefined/null Product, but it depends on the ON DELETE rule contained in the foreign key of the OrderItem. I'd RESTRICT the deletion of products that are in OrderItems to prevent it. I'd use an isActive flag instead of deleting or soft-deleting a product.

### Question 13
What are the main differences you've noticed between Lucid, TypeORM and Rails Active Record?
Answer: Lucid is very similar to Rails Active Record, but I think Rails has it less verbose, maybe because of the dynamic typing. One example is the relationships from Rails and Lucide. In Rails we can use on-liner class macros (has_many :orders, belongs_to :user), while in Lucid we need to use decorators and explicit TS types (@hasMany => Order). I don't know how to compare it with TypeORM, I just used initial version of it, like 0.2.X.
