# Dependency Management and Extensibility — Mock Interview

The answers illustrate explicit dependency reasoning without assuming that
every application needs a container or a plugin architecture.

## Receipt notification

### Interviewer: `ReceiptService` constructs an SMTP client. How would you change it?

**Candidate:** I would identify what the service needs: to send a receipt,
not necessarily to speak SMTP. I would define a narrow sending capability
and inject it through the constructor. An SMTP adapter implements the
capability, and the startup composition root creates and wires both.

### Interviewer: How does that change testing?

**Candidate:** A unit test can provide a fake sender that records the message
or simulates a failure. The test focuses on whether the service creates the
right receipt and handles the outcome, without using a real mail server. I
would not assert unrelated internal call details.

### Interviewer: Would you make every collaborator an interface?

**Candidate:** No. I would introduce a contract where it represents a
meaningful capability, likely variation, or external boundary. If a
collaborator is simple and stable and there is no useful test seam or
variation, direct construction may be clearer.

## Choosing wiring style

### Interviewer: There are only three objects in a command-line utility. Do you need a DI framework?

**Candidate:** Probably not. I can construct them explicitly in `main` and
pass required dependencies through constructors. That makes the graph
visible with little machinery.

### Interviewer: At what point might a framework help?

**Candidate:** If the application grows many shared registrations, scopes,
or lifecycle rules and manual wiring becomes repetitive, a framework may
remove real complexity. I would still keep the graph understandable and
avoid resolving services from deep inside business code.

### Interviewer: Is DI the same thing as IoC?

**Candidate:** No. DI is supplying collaborators from outside an object.
IoC is broader, including a framework controlling lifecycle or calling
application callbacks. DI is one form of IoC.

### Interviewer: Explain setter injection.

**Candidate:** It can fit a truly optional or intentionally reconfigurable
dependency, provided the object's behavior before and after configuration is
defined. For a required collaborator, constructor injection is safer because
the instance can be valid immediately.

## Payment provider variation

### Interviewer: Our payment code supports one provider. A second may arrive. How do you design for it?

**Candidate:** I would first identify the common business capability and
which provider details are likely to differ. A payment service can own
common rules; a narrow provider contract can be implemented by adapters
that translate each provider's API. Concrete selection belongs in the
composition root or a clear runtime policy.

### Interviewer: What if providers have different capabilities?

**Candidate:** I would not force a false identical contract. If a capability
is optional or provider-specific, model that difference explicitly or keep
it in the adapter boundary. The caller should not assume a behavior the
contract cannot guarantee.

### Interviewer: Does “open for extension, closed for modification” mean we cannot edit existing code?

**Candidate:** No. It is a goal for stable policy: a credible variant should
fit a seam without broad edits to unrelated code. A localized modification
can be simpler than speculative extensibility. I would compare the costs
with the actual change requirement.

## Hidden state and testability

### Interviewer: A service calls `ServiceLocator.get(PaymentGateway)`. What is the problem?

**Candidate:** Its constructor hides a real dependency. A reader cannot tell
what it requires, tests depend on ambient global state, and lifecycle can be
unclear. I would confine any framework lookup at the boundary, resolve the
gateway there, and pass it explicitly into the service.

### Interviewer: How do you decide if an interface is a useful test seam?

**Candidate:** It should isolate a meaningful external effect or varying
capability. A fake can then produce outcomes that are hard to reproduce
reliably through a network. If the interface only mirrors a trivial class
with no variation or isolation benefit, it may be unnecessary.

### Interviewer: How do you ensure two adapters are substitutable?

**Candidate:** I define the caller-visible preconditions, result, and failure
semantics, then verify both implementations against those expectations.
Shared contract tests can exercise common cases, while provider-specific
tests cover differences.

## Lifecycles and final review

### Interviewer: A framework registers a payment client as a singleton. What do you verify?

**Candidate:** Whether the client is safe for concurrent calls, whether its
resources should be shared, and who owns its cleanup. A singleton scope does
not make mutable state thread-safe or guarantee that the lifetime matches
the intended operation.

### Interviewer: How do you recognize that a service has too many dependencies?

**Candidate:** I look for unrelated responsibilities and collaborators that
serve separate reasons to change. A long constructor can be a signal, but
not proof. I would split only cohesive behavior with clearer ownership,
rather than hiding dependencies in a container.

### Interviewer: Summarize your approach.

**Candidate:** Make requirements explicit through constructors, wire
concrete implementations at the composition boundary, and keep contracts
narrow around real capabilities. Use manual wiring until it becomes
meaningfully repetitive; use a framework when lifecycle or graph management
justifies it. Add seams for real variation and test isolation, not for
hypothetical possibilities.
