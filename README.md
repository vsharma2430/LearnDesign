# Learn System Design

[![GitHub Pages](https://img.shields.io/badge/Open-Learning%20Site-blue)](https://vsharma2430.github.io/LearnDesign/)
[![Node tests](https://img.shields.io/badge/Tests-node--test-brightgreen)](./tests/site.test.mjs)

A structured, self-paced repository for learning computer science foundations, database concepts, and high-level and low-level system design.

**[Open the interactive learning site](https://vsharma2430.github.io/LearnDesign/)**

## Learning tracks

| Track | Topics covered | Modules | Start |
| --- | --- | ---: | --- |
| Foundations: Networking | Routing, transport protocols, DNS, HTTP/HTTPS, and request flow | 8 | [Roadmap](./topics/network.md) · [Lessons](./network/) |
| Foundations: Operating Systems | Processes, threads, scheduling, synchronization, memory, I/O, and Linux | 11 | [Roadmap](./topics/os.md) · [Lessons](./os/) |
| Foundations: SQL and Databases | Relational design, transactions, indexing, query plans, joins, and scaling | 11 | [Roadmap](./topics/sql.md) · [Lessons](./sql/) |
| High-Level Design | Scalability, availability, caching, storage, messaging, distributed systems, and architecture trade-offs | 34 | [Roadmap](./topics/hld.md) · [Modules](./hld/) |
| Low-Level Design | OOP, relationships, SOLID, UML, design patterns, concurrency, and clean code | 16 | [Roadmap](./topics/lld.md) · [Modules](./lld/) |

Each numbered module contains lesson notes and, where applicable, practice questions and mock interview prompts.

## Start learning

### 1. Choose a path

- New to system design: begin with networking, operating systems, and SQL.
- Preparing for HLD interviews: review the foundations, then follow the HLD modules in order.
- Preparing for LLD interviews: start with OOP and SOLID principles, then practice a design problem after each patterns section.

### 2. Use a repeatable study loop

1. **Learn** the concept and identify its assumptions.
2. **Trace** the normal flow and failure modes.
3. **Practice** recall and answer the interview prompts.
4. **Build** a diagram, query, or small implementation.
5. **Review** the trade-offs and revisit the topic after a few days.

For a full design, use:

```text
requirements -> constraints -> architecture -> trade-offs -> validation
```

For a low-level design, use:

```text
requirements -> entities -> responsibilities -> interactions -> edge cases -> tests
```

### 3. Add interview practice

Do not read a mock answer before attempting the problem. State assumptions, draw the primary flow, identify bottlenecks and failure points, then compare at least two alternatives.

## 12-week study plan

| Phase | Weeks | Focus |
| --- | --- | --- |
| Foundations | 1–3 | Networking, operating systems, relational design, transactions, and SQL |
| Core architecture | 4–6 | APIs, load balancing, caching, storage, messaging, and traffic management |
| Distributed systems | 7–9 | Consistency, failure handling, availability, consensus, observability, and architecture patterns |
| Interview practice | 10–12 | HLD scenarios, LLD implementation, diagrams, timed explanations, and weak-area revision |

Adjust the pace to your background. Four or five focused sessions per week are enough to make progress, but revisit difficult topics with spaced repetition.

## Interactive reader

The learning site provides:

- Topic catalog with module counts
- Responsive lesson reader
- Option to hide or restore the progress and topic sidebar on any device
- Light, dark, daylight, and system themes
- Adjustable font family and size
- Paragraph indentation and reader preferences
- Saved lesson progress in local browser storage
- Mermaid diagrams and sanitized Markdown rendering

The catalog is generated from `topics/*.md` and each track's numbered module directories. The reader loads Google Fonts and third-party rendering libraries from CDNs.

## Repository layout

```text
network/         Networking modules
os/              Operating-system modules
sql/             Database and SQL modules
hld/             High-level design modules
lld/             Low-level design modules
topics/          Roadmaps used to build the site catalog
site/            Static learning-site source
scripts/         Dependency-free Node.js catalog builder
tests/           Site and catalog behavior tests
books/           Supplemental PDF study material
.github/workflows/GitHub Pages deployment
```

Within the HLD and foundation tracks, a typical module is organized as:

```text
lessons.md       Core lesson notes
practice.md      Exercises and practice prompts
mock.md          Interview-style questions and answers
```

Not every module has every optional file. For example, some HLD modules do not include an overview README, so the catalog uses `lessons.md` as the primary lesson content.

## Run locally

Node.js 18 or newer is recommended. The build has no third-party package dependencies.

```bash
# Build the catalog and copy module content into site/
node scripts/build-site.mjs

# Serve the static site
cd site
python3 -m http.server 4173
```

Open `http://localhost:4173/`.

Run the build again whenever a Markdown file or module directory changes.

```bash
node --test tests/*.test.mjs
```

## Deploy

GitHub Pages is deployed through [`.github/workflows/pages.yml`](./.github/workflows/pages.yml). Pushing to `main` runs the build and deploys the complete `site/` directory.

## Contributing

Keep contributions focused on learner outcomes:

- Add or update content in the relevant `network/`, `os/`, `sql/`, `hld/`, or `lld/` module.
- Preserve numbered module ordering and use clear, descriptive titles.
- Include objectives, examples, assumptions, trade-offs, and practice prompts where applicable.
- Update the matching roadmap in `topics/` when changing module structure or topic coverage.
- Run the build and site tests before opening a pull request.
