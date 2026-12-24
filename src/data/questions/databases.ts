import { ALL, EARLY, LATER, WORKING, type Question } from "../types";

export const databases: readonly Question[] = [
  {
    id: "primary-vs-foreign-key",
    ask: "What is a primary key, and what is a foreign key?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["A primary key identifies exactly one row", "identifies | unique | one row | each row"],
      ["It cannot be empty, and there is one per table", "not null | null | empty | only one | one primary key"],
      ["A foreign key points to a row in another table", "another table | other table | points to | refers | reference | links"],
      ["It stops data that belongs to nobody", "integrity | orphan | does not exist | prevents | invalid | cannot insert | consistent"],
      ["A small example with two tables", "customer | order | student | course | department | employee | for example"],
    ],
    model:
      "A primary key identifies exactly one row in a table. It must be unique and cannot be empty. A foreign key is a column that points to the primary key of another table, so the rows stay connected. A table has only one primary key, but it can have many foreign keys. For example, every order has a customer_id that points to a row in customers. The database then refuses an order for a customer who does not exist. That is called referential integrity, and it protects the data even when the program has a bug.",
    slip: "Saying that a foreign key must be unique. Many orders can point to the same customer.",
    next: "Would you use an email address as a primary key?",
  },
  {
    id: "inner-vs-left-join",
    ask: "Explain the difference between an INNER JOIN and a LEFT JOIN.",
    kind: "explain",
    levels: EARLY,
    points: [
      ["INNER JOIN keeps only rows that match in both tables", "only matching | both tables | match | common"],
      ["LEFT JOIN keeps every row of the left table", "all rows | every row | left table | keeps all"],
      ["Where nothing matches, the right side is NULL", "null | empty | missing"],
      ["An example where the difference matters", "customers | orders | without | students | employees | for example | no order"],
      ["A condition on the right table in WHERE can undo the LEFT JOIN", "where | on clause | on condition | becomes inner | turns into"],
    ],
    model:
      "An INNER JOIN returns only the rows that have a partner in both tables. A LEFT JOIN returns every row of the left table, and where there is no partner, the columns of the right table are NULL. If I want a list of all customers with their orders, INNER JOIN hides customers who never ordered. LEFT JOIN shows them, and with WHERE orders.id IS NULL I find exactly those. One trap: a normal condition on the right table in WHERE throws the NULL rows away again, so it belongs in the ON part.",
    slip: "Drawing two circles and stopping there. Say what happens to a customer without orders.",
    next: "How do you count the orders per customer and still show zero?",
  },
  {
    id: "normalisation",
    ask: "What is database normalisation, and when would you not follow it?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Every fact is stored once", "once | one place | no duplicate | redundancy | repeated | duplicate data"],
      ["Tables are split and linked with keys", "split | separate tables | divide | foreign key | linked | smaller tables"],
      ["It prevents contradictions when data changes", "update | inconsistent | anomaly | contradiction | change in one place | wrong | disagree | two copies | two versions"],
      ["The first three normal forms, in simple words", "first normal form | 1nf | 2nf | 3nf | third normal form | atomic | depends on the key"],
      ["Copies on purpose for fast reading or reports", "denormalise | denormalize | reports | read faster | fewer joins | analytics | performance"],
    ],
    model:
      "Normalisation means that every fact is stored in one place. If the address of a customer is copied into every order, one day two copies will disagree. So I keep customers in one table and orders in another, and link them with a key. In simple words: one value per field, and every column depends on the key of its table and on nothing else. I go against it on purpose for reports that join many tables all day, or to keep history. The price on an invoice must be copied, because the product may cost more tomorrow.",
    slip: "Listing the normal forms by number without being able to say why anyone wants them.",
    next: "Is storing the total of an order a violation? Would you do it?",
  },
  {
    id: "database-index",
    ask: "What is a database index, and what does it cost?",
    kind: "explain",
    levels: ALL,
    points: [
      ["It is a sorted structure that finds rows without reading the whole table", "b-tree | sorted | without scanning | full table scan | book | whole table | lookup | faster"],
      ["It speeds up searching, joining and sorting on that column", "where | join | order by | search | filter | reads"],
      ["Writing gets slower, because the index is updated too", "insert | update | write | slower writes"],
      ["It takes space", "space | storage | disk | memory"],
      ["It helps little when a column has few different values", "few values | selectivity | gender | low cardinality | small table | many rows | not used | two values | yes and no | only a few values | few different"],
    ],
    model:
      "An index is an extra structure, usually a B-tree, that keeps the values of a column sorted with a link to the row. It works like the index of a book: I jump to the page instead of reading everything. It speeds up WHERE, JOIN and ORDER BY on that column. The cost is space, and slower writes, because every insert must update the index as well. So I add one for queries that run often and select few rows. An index on a column with two values, like yes and no, usually brings nothing.",
    slip: "“Indexes make the database faster.” They make some reads faster and most writes slower.",
    next: "In which order would you put the columns of an index on two columns?",
  },
  {
    id: "where-vs-having",
    ask: "What is the difference between WHERE and HAVING?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["WHERE filters rows before they are grouped", "before grouping | before group by | rows before | filters rows | individual rows"],
      ["HAVING filters groups afterwards", "after group by | after grouping | filters groups | groups"],
      ["COUNT, SUM and AVG belong in HAVING", "count | sum | avg | aggregate"],
      ["Filter early when you can, it is faster", "faster | less data | performance | early | fewer rows | efficient | less to group | fewer to group | before grouping"],
    ],
    model:
      "WHERE looks at single rows before they are grouped, and HAVING looks at the groups afterwards. If I want cities with more than 100 active customers, “active” goes into WHERE, because it is a fact about one customer. “More than 100” goes into HAVING, because it is a count over the group. Everything that can go into WHERE should go there, because the database then has less to group.",
    slip: "Trying to write COUNT(*) in WHERE. The groups do not exist at that moment.",
    next: "In which order does the database run the parts of a SELECT?",
  },
  {
    id: "acid",
    ask: "What is a transaction, and what does ACID mean?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["Several steps that happen together or not at all", "all or nothing | together | not at all | atomic | roll back | either all"],
      ["The rules of the data hold before and after", "consistent | consistency | rules | constraints | valid"],
      ["Transactions running at the same time do not disturb each other", "isolation | isolated | at the same time | concurrent | disturb | other transactions"],
      ["Once saved, it stays saved, even after a crash", "durability | durable | crash | power | permanent | survive"],
      ["The bank transfer, or another example", "bank | transfer | account | order | booking | for example | payment"],
    ],
    model:
      "A transaction is a group of steps that belong together. When I transfer 500 rupees, one account goes down and the other goes up. If the server stops in between, both must be undone, because money must never disappear. That is A, atomic. C, consistent, means the rules of the data hold before and after. I, isolated, means that two transfers at the same time do not see each other's half-finished work. D, durable, means that once it is confirmed, it survives a crash. All of this costs some speed, so some NoSQL stores promise less.",
    slip: "Knowing the four words but not being able to say what goes wrong without each of them.",
    next: "What is a dirty read?",
  },
  {
    id: "sql-vs-nosql",
    ask: "How do you choose between a SQL and a NoSQL database?",
    kind: "explain",
    levels: ALL,
    points: [
      ["Tables with a fixed structure against documents, keys or graphs", "tables | schema | fixed structure | document | key value | json | flexible | graph"],
      ["What questions you will ask the data", "queries | joins | access pattern | relations | relationships | reports | how it is used"],
      ["Transactions and correct data", "transaction | acid | consistent | consistency | money | payments"],
      ["Scale across many servers", "scale | horizontal | many servers | shard | large amounts | writes | distributed"],
      ["A default and a reason to leave it", "start with | by default | postgres | unless | usually | most projects | both | my default | default is | first choice"],
    ],
    model:
      "I look at how the data will be used. A SQL database fits data with clear relations, reports and transactions: orders, payments, students. NoSQL is a family. Document stores fit records that differ from each other, key-value stores are very fast for simple lookups like sessions, and many of them spread easily over several servers. My default is PostgreSQL, because it is reliable and can store JSON too. I would leave it when I know one access pattern that needs huge scale, for example billions of sensor readings.",
    slip: "“NoSQL is faster” or “SQL does not scale”. Both are too simple. Talk about the questions you ask the data.",
    next: "Where would you store chat messages, and why?",
  },
  {
    id: "delete-truncate-drop",
    ask: "What is the difference between DELETE, TRUNCATE and DROP?",
    kind: "explain",
    levels: ["fresher"],
    points: [
      ["DELETE removes chosen rows, with WHERE", "where | chosen rows | specific rows | some rows | selected | row by row"],
      ["TRUNCATE empties the whole table quickly", "all rows | whole table | empties | fast | quick"],
      ["DROP removes the table itself", "table itself | structure | removes the table | table is gone | definition"],
      ["What can be undone depends on the database", "rollback | roll back | undo | transaction | depends | commit"],
    ],
    model:
      "DELETE removes rows, and with WHERE I choose which ones. It can be rolled back inside a transaction. TRUNCATE empties the whole table at once. It is much faster, but I cannot choose rows. DROP removes the table itself, with its columns and indexes. If TRUNCATE can be undone depends on the database: in PostgreSQL and SQL Server it can, inside a transaction. In MySQL and Oracle it is committed at once. So I check twice before I run it.",
    slip: "Saying that TRUNCATE can never be rolled back. It depends on the system, and saying so shows experience.",
    next: "You ran a DELETE without WHERE on the live database. What now?",
  },
  {
    id: "slow-query",
    ask: "A query that was fast is now slow. How do you find out why?",
    kind: "explain",
    levels: WORKING,
    points: [
      ["Look at the execution plan", "explain | execution plan | query plan | analyse"],
      ["Check for a full scan or a missing index", "full table scan | sequential scan | missing index | index | scan"],
      ["Ask what changed: data, code or load", "what changed | grew | more data | new version | deploy | recently | growth | load"],
      ["Reduce the work: fewer rows, columns and round trips", "fewer rows | select * | only the columns | limit | pagination | n+1 | loop | round trip"],
      ["Measure before and after", "measure | before and after | compare | test | real data | time it"],
      ["Locks or old statistics", "lock | statistics | waiting | vacuum | blocked | stale"],
    ],
    model:
      "First I ask what changed: more data, a new release or more users. Then I look at the plan with EXPLAIN ANALYZE, on real data. Often it shows a full scan because an index is missing, or because a function around the column stops the index from being used. I also check if the query waits for a lock, and if the statistics are old. If the plan is fine, the program may run the query in a loop, once per row. I change one thing, measure again, and keep only what helps.",
    slip: "Adding indexes by guessing. Look at the plan first, and show the number before and after.",
    next: "Why might the database ignore an index that exists?",
  },
  {
    id: "second-highest-salary",
    ask: "How would you find the second highest salary in a table of employees?",
    kind: "explain",
    levels: EARLY,
    points: [
      ["The highest salary below the maximum", "max | maximum | below | less than the | smaller than | subquery"],
      ["Or a ranking", "dense_rank | dense rank | rank | row_number | window function | limit | offset | order by"],
      ["Two people can earn the same", "same salary | ties | duplicate | distinct | equal"],
      ["What to return when there is no second one", "null | only one | no second | empty | not exist"],
    ],
    model:
      "The simple way is a subquery: select the maximum salary that is smaller than the maximum of the whole table. That handles two people with the same top salary, and it returns NULL when there is no second value. If someone asks for the third or the tenth, I use DENSE_RANK ordered by salary, descending, and pick the rank I need. I use DENSE_RANK and not ROW_NUMBER, because with ROW_NUMBER two people with the same top salary would become number one and number two.",
    slip: "Writing LIMIT 1 OFFSET 1 without DISTINCT. With a tie at the top it returns the highest salary again.",
    next: "Now find the second highest salary in each department.",
  },
  {
    id: "last-ticket",
    ask: "Two people buy the last ticket in the same second. How do you make sure that it is sold only once?",
    kind: "explain",
    levels: LATER,
    points: [
      ["The danger: both read “1 left” before either writes", "both read | race | at the same time | both see | read before | same moment"],
      ["One update that checks and changes at once", "atomic | update & where | where stock | affected rows | in one statement | condition"],
      ["Or a lock on the row in a transaction", "lock | for update | transaction | pessimistic | wait"],
      ["Or a unique rule on the seat", "unique | constraint | optimistic | version"],
      ["A clear answer for the second person", "sold out | message | second person | loser | tell | refund | hold | reserve"],
    ],
    model:
      "The danger is that both requests read “one left” before either of them writes. So I do not read first and write later. I use one statement: UPDATE tickets SET left = left - 1 WHERE id = 5 AND left > 0. The database runs these one after the other, and if zero rows were changed, the ticket is gone. With numbered seats, a unique constraint on event and seat does the same job. Another way is a transaction that locks the row with SELECT FOR UPDATE, so the second request waits. For a longer checkout I reserve the seat for ten minutes. The second person sees “sold out” before paying, never after.",
    slip: "Solving it with a check in the application code. With two servers that check sees nothing.",
    next: "What happens if the payment fails after the ticket is reserved?",
  },
];
