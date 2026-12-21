# Clean Code for LLD — Mock Interview

The discussion models how to improve clarity while preserving behavior.

## Untangling an order workflow

### Interviewer: We have `processOrder()` that validates, charges, stores, and emails. What would you change?

**Candidate:** I would first clarify the sequence and partial-failure rules.
The name `processOrder` hides important outcomes. A coordinator can orchestrate
the workflow, while validation or domain rules live with the order policy,
payment is behind its boundary, persistence belongs to a repository, and
email delivery follows an explicit notification policy.

### Interviewer: Would you make one class for each of those steps?

**Candidate:** Not automatically. I would split responsibilities that change
for different reasons or have distinct ownership. If a helper only forwards
one call and adds no meaningful concept, it may add indirection rather than
clarity.

### Interviewer: What should the coordinator promise if the email fails after the order is stored?

**Candidate:** That depends on the business contract. It should not report
the whole order as failed if the order is already committed and could be
retried into a duplicate. We need an explicit delivery policy, such as a
recorded notification outcome or a retryable notification task. I would make
the result reflect what is known.

### Interviewer: How do you keep the order invariant protected?

**Candidate:** Put the rule with the owner of the relevant state or at the
transaction boundary that can enforce it. The controller and email sender
should not independently reimplement the same rule.

## Naming and readability

### Interviewer: A class called `Manager` has 40 methods. What is your first step?

**Candidate:** I would inspect its responsibilities and reasons to change,
not start by dividing at a fixed method count. The class may be coordinating
several unrelated workflows. I would identify cohesive policies and move
them to clear owners while keeping their invariants intact.

### Interviewer: Is `OrderData` a good name?

**Candidate:** Only if it represents an intentionally generic data transfer
shape. If it has domain meaning, I would choose a name such as `Order`,
`OrderSummary`, or `OrderSubmission` according to what it represents.
`Data` often hides the distinction.

### Interviewer: You see a comment above `total += item.price` saying “add item price.” What do you do?

**Candidate:** Remove it because it restates the code. If there is a
non-obvious business reason for the calculation or a rounding constraint,
the comment should explain that rationale instead.

### Interviewer: Does extracting `validateX()` for every conditional improve readability?

**Candidate:** Not always. A helper helps when it names a meaningful rule,
removes duplication, or makes the main flow clearer. A helper that just
renames one obvious expression can force a jump without adding meaning.

## Tests and seams

### Interviewer: What tests would you write for a booking service?

**Candidate:** I would test a successful reservation, an attempt to reserve
an unavailable seat, and the invariant that the seat cannot be assigned
twice. I would also simulate persistence failure and verify the service does
not claim a confirmed booking. Notification failure should be tested if its
handling is part of the service contract.

### Interviewer: How do you isolate the notification?

**Candidate:** Inject a narrow sender capability or use another seam at the
external boundary. A fake can simulate success or failure. I would not mock
every internal object or assert a long chain of incidental calls.

### Interviewer: A test verifies the exact private helper call sequence. Is that valuable?

**Candidate:** Only if the sequence is itself part of the observable
contract. Otherwise it couples the test to implementation and makes safe
refactoring harder. I would assert the result and invariant instead.

### Interviewer: Is a unit test enough to verify the mail adapter?

**Candidate:** A unit test can verify application decisions through a fake.
An integration test may be needed to validate the adapter's real interaction
with its boundary. They answer different questions.

## Errors and code changes

### Interviewer: A method catches every exception and returns `false`. Is that clean?

**Candidate:** It hides why the operation failed and can swallow programming
defects. I would catch only where the caller can recover, where a boundary
needs translation, or for cleanup, and preserve useful cause and context.
The return contract should distinguish expected failures meaningfully.

### Interviewer: How would you safely refactor the order workflow?

**Candidate:** I would first document the current observable behavior and
partial-failure semantics. Then I would make small structural changes,
preserving the contract and running focused tests. If the behavior needs to
change, I would identify that separately rather than hiding it inside a
refactor.

### Interviewer: What is your rule for class size?

**Candidate:** There is no useful universal line limit. I look at cohesion,
public contract clarity, resource ownership, and reasons to change. A large
cohesive class may be easier than several tiny forwarding classes.

### Interviewer: Summarize your clean-code priorities.

**Candidate:** I make names reflect domain meaning, keep responsibilities
cohesive, show side effects and failure behavior, and preserve invariants at
clear owners. I use comments for rationale and tests for observable behavior,
adding seams only where they isolate a real boundary.
