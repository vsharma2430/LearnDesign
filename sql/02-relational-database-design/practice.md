# Relational Database Design: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) What is a candidate key?

**Answer:**

A column or set of columns that uniquely identifies a row and could serve as a primary key.

## 2) How do you model a many-to-many relationship?

**Answer:**

Create a junction table with foreign keys to both sides and relationship attributes.

## 3) Why normalize?

**Answer:**

To remove update, insert, and delete anomalies and keep one source of truth.

## 4) What does 2NF correct?

**Answer:**

It removes dependencies on only part of a composite key.

## 5) What does 3NF correct?

**Answer:**

It removes transitive dependencies in which a non-key attribute depends on another non-key attribute.

## 6) When is denormalization justified?

**Answer:**

When measurements show a read bottleneck and the system has a defined synchronization and staleness strategy.

## 7) What is an ERD?

**Answer:**

A diagram of entities, attributes, keys, and relationship cardinality.

## 8) Compare surrogate and natural keys.

**Answer:**

Surrogate keys are stable technical identifiers; natural keys carry external meaning and may change or have format constraints.
