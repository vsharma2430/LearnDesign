# LLD Interview Approach — Mock Interview

This mock shows an interview conversation with clarification, explicit
assumptions, design choices, and incremental follow-ups. The exact design
depends on the answers provided.

## Parking lot design

### Interviewer: Design a parking lot.

**Candidate:** Before modeling it, I would clarify the core rules. How many
vehicle and space categories matter, can small vehicles use larger spaces,
and are payment and reservations in scope?

### Interviewer: Three vehicle sizes, cars may use larger spaces, no advance reservations. Payment is in scope only as a fee calculation.

**Candidate:** I will assume assignment should prefer the smallest compatible
available space, and the lot has a fixed collection of spaces. I will model
payment as a fee result rather than integrate a payment provider.

### Interviewer: What are your main objects?

**Candidate:** A `ParkingSpace` has an identity, size, and availability. A
`Vehicle` has a category. A `ParkingSession` or ticket records which vehicle
uses which space and its entry time. The lot owns assignment and availability;
a pricing policy calculates the fee from the session.

### Interviewer: Walk through vehicle entry.

**Candidate:** The entry operation validates the vehicle, finds the smallest
compatible available space, reserves it, and creates a session. The
compatibility rule and reservation must not be duplicated across a UI and
controller. If concurrent entry is possible, checking and claiming the space
must be atomic.

### Interviewer: What happens when no space fits?

**Candidate:** Return an explicit unavailable outcome and leave all space
state unchanged. I would test that path as well as a successful assignment.

### Interviewer: Walk through exit and payment.

**Candidate:** Calculate the fee from the session and selected pricing
policy. Since payment processing is out of scope, I would return or record
the fee. Then release the space according to the agreed exit rule. If actual
payment were added, I would clarify whether the space is released before or
after payment success and how timeouts are reconciled.

### Interviewer: What tests matter?

**Candidate:** A compatible space is selected, no compatible space produces
no state change, and two simultaneous attempts cannot claim one space. I
would also test fee calculation at a boundary time.

## Adapting to a follow-up

### Interviewer: Now support a monthly pass.

**Candidate:** That changes pricing eligibility, not space assignment. I
would introduce or extend a pricing policy that can consider the pass and
session, keeping the occupancy invariant unchanged. I would test both pass
and ordinary pricing paths.

### Interviewer: Why not build a plugin system for every pricing model now?

**Candidate:** A policy boundary is justified if multiple pricing rules are
credible, but a general plugin system is more machinery than the stated
variation needs. I would start with a small contract and add registration
flexibility only if requirements demand it.

## Library checkout

### Interviewer: Design library checkout with holds and due dates.

**Candidate:** I would clarify whether an item means a title or a physical
copy, how holds are ordered, and whether fines or notifications are included.

### Interviewer: Multiple copies exist; holds are title-based and first-come, first-served. Ignore fines.

**Candidate:** I will distinguish `Title` from `Copy`. A `Loan` associates a
member with a copy and checkout/due dates. A `Hold` identifies a member's
place for a title. A checkout operation checks member eligibility and copy
availability, then creates the loan and updates the copy consistently.

### Interviewer: What happens when a checked-out copy is returned and holds exist?

**Candidate:** Close the loan, find the next eligible hold in order, and
assign the copy to that hold for its pickup period. If no hold exists, mark
the copy available. I would make the ordering and pickup deadline explicit
rules rather than scattering them across callers.

### Interviewer: How do you handle two checkout attempts for the same copy?

**Candidate:** The availability check and loan creation must be one atomic
transition at the state boundary. I would test concurrent attempts and assert
one loan at most. If this spans service instances, an in-process lock would
not be enough; the shared storage boundary must enforce the invariant.

## Elevator controller

### Interviewer: Design an elevator system.

**Candidate:** I would clarify number of cars and floors, request types,
safety constraints, and whether dispatch optimization or hardware control is
in scope.

### Interviewer: Several cars, hall calls and cabin destinations. Use a simple dispatch policy; hardware is out of scope.

**Candidate:** I would model each car's floor, direction, door state, and
assigned stops. A controller assigns hall calls using a clearly stated
simple policy. The car state transition protects rules such as not moving
while doors are open. I would avoid claiming optimal scheduling.

### Interviewer: How would you represent a request?

**Candidate:** A hall request includes floor and direction; a cabin request
includes a destination. Validation rejects floors outside the building.
The controller can deduplicate compatible pending work if that is part of
the requirements.

### Interviewer: What is one important failure or edge test?

**Candidate:** An invalid floor must not change any car state. I would also
test that a car in the door-open state cannot transition to moving.

## Board game engine

### Interviewer: Design a board game engine for legal turns.

**Candidate:** Which game, whether multiple rule sets are required, and
whether undo or networking is in scope will affect the model. I can start
with one game and keep UI and network transport out of the engine.

### Interviewer: One game only. A move must be legal and only the active player can act.

**Candidate:** A game state contains board position, active player, and
status. A move is validated against that state and the game rules. A legal
move produces an updated state and advances the turn; an illegal or wrong
player move returns an error without changing the state.

### Interviewer: Where do legal-move rules belong?

**Candidate:** With the rules or engine component that has the board state
and can enforce the transition. I would keep rendering separate. Tests would
cover a legal move, invalid move, wrong player, and move after terminal
status.

### Interviewer: Now support a second game.

**Candidate:** I would identify which behavior varies: legal move validation,
turn progression, and win conditions. If those rules differ, a focused rules
contract may help. I would not generalize the board representation until
the second game's needs are understood.

## Closing reflection

### Interviewer: What would you do differently if we had only ten minutes?

**Candidate:** I would clarify the highest-impact rules, state assumptions
for the rest, model the primary entities and invariant, and walk one success
and one failure. I would keep diagrams small, avoid speculative features,
and use remaining time for the most important trade-off or follow-up.

### Interviewer: How do you handle a requirement that invalidates your assumption?

**Candidate:** I would acknowledge the changed assumption, locate the
affected boundary or invariant, and update that part of the design. Then I
would rerun the scenario and revise the tests rather than restarting or
defending the old model.
