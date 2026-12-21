# LLD Interview Approach — Practice

For each prompt, spend a few minutes clarifying requirements before naming
classes. State assumptions when details are unavailable. Then outline the
core model, trace one success and one meaningful failure, and explain what
you would test.

## 1. Parking lot

### Prompt

Design a parking lot with multiple vehicle sizes and a pricing policy.

### Clarifying questions

- Which vehicle categories and space sizes are in scope?
- Can a vehicle use a larger space, and what assignment policy applies?
- Is pricing hourly, fixed, or configurable by vehicle/space?
- Are payment processing, reservations, and multiple entrances in scope?
- What should happen if payment or exit processing fails?

### Example approach

**Assumptions:** Vehicles are assigned one space on entry; a larger space may
fit a smaller vehicle only if the policy permits it. Payment is represented
as a pricing result, not a live payment integration.

Model the lot as the owner of spaces and availability, a ticket or parking
session with identity and lifecycle, and a pricing policy that calculates
the fee. Keep the compatibility rule and assignment operation together so
two arrivals cannot take the same space. A coordinator can sequence entry
and exit without owning every rule.

Trace entry: find a compatible available space, reserve it, and create the
session. Trace exit: calculate the fee from the session and policy, collect
or record payment outcome if in scope, then release the space only according
to the defined success/failure rule.

Test a normal entry/exit, no compatible space, and two concurrent attempts
for one remaining space if concurrency is in scope. Avoid adding reservation
and payment subsystems unless requirements justify them.

## 2. Library checkout

### Prompt

Design a library checkout flow with holds, due dates, and unavailable copies.

### Clarifying questions

- Are books titles, physical copies, or both represented?
- Can a member hold a title when every copy is checked out?
- How are due dates and renewals determined?
- What happens when a copy is returned while holds exist?
- Are fines or notifications in scope?

### Example approach

**Assumptions:** A title can have multiple physical copies. A hold is placed
on a title; when a copy becomes available, the next eligible hold receives
it for a defined pickup period. Fines are out of scope.

Distinguish a catalog title from a copy with its own availability lifecycle.
A loan connects a member and a copy with checkout and due-date values. A hold
has its own place/status and is associated with a member and title. A library
service coordinates checkout and return; policies determine eligibility and
due dates.

Trace checkout by verifying member eligibility and copy availability,
creating the loan, and marking the copy unavailable as one coherent operation.
On return, close the loan and either fulfill the next eligible hold or make
the copy available.

Test checkout of an unavailable copy, duplicate checkout attempts, hold
ordering, and a return with a waiting hold. Explain whether these updates
must be atomic if multiple librarians or services can act concurrently.

## 3. Elevator controller

### Prompt

Design an elevator controller. Clarify what is in scope before modeling
scheduling.

### Clarifying questions

- How many elevators, floors, and request types are included?
- Do users choose a destination inside the elevator or only call a direction?
- Is dispatch optimization in scope, or can we use a simple policy?
- What safety constraints must never be violated?
- Are hardware sensors and failures modeled, or represented as external input?

### Example approach

**Assumptions:** Multiple cars serve a fixed set of floors; hall calls request
a direction and cabin requests specify a destination. We model control
decisions, not motor hardware or optimized scheduling.

Represent each car's current floor, direction, door state, and assigned
stops. A controller receives requests and assigns them using a simple,
stated policy. A state transition should not move the car through an
impossible door/motion combination. Keep dispatch policy replaceable only
if alternate policies are a credible requirement.

Trace a hall call: validate the floor and direction, select a car under the
chosen rule, add the request, and update the car's work. Trace a car at a
requested floor: stop, open doors, wait for a close condition, then continue.

Test invalid floors, duplicate requests, and a door-open state that blocks
movement. Do not claim a globally optimal schedule unless the requirement
and algorithm are actually specified.

## 4. Board game engine

### Prompt

Design a board game engine that supports turns and legal moves.

### Clarifying questions

- Which game's rules and board are in scope?
- Are pieces and legal moves fixed, or must multiple games be supported?
- How are turns advanced and invalid moves reported?
- Is undo, persistence, multiplayer networking, or a user interface included?
- What ends the game?

### Example approach

**Assumptions:** One game is supported first; networking and UI are out of
scope. A game state contains board position, active player, and status.
Rules validate a proposed move against the current state and produce a new
state only for a legal move.

Keep the game state and rule evaluation coherent. Use value representations
for positions and moves when identity is unnecessary. The engine coordinates
turn validation and state transition; it should not mix UI rendering or
network transport into rule logic.

Trace a legal move: check game status and active player, validate the move,
apply it, and update turn/status. For an illegal move, return a clear outcome
without changing the state.

Test a legal move, an illegal move, a wrong-player move, and a terminal-state
move. If supporting a second game is a real requirement, identify which rules
vary and introduce a narrow rules boundary rather than a generic framework
before the first game is understood.

## Self-review after each attempt

Answer these questions in writing:

1. Which assumptions did I state, and which questions would change my model?
2. What are the important entities, values, and external collaborators?
3. Which component owns each invariant and state transition?
4. Can I walk through one normal path and one failure path?
5. Did I choose a diagram that clarified structure or behavior?
6. Are any patterns solving a demonstrated problem, or just adding names?
7. What tests would prove the core behavior and important edge cases?
8. What would change if a likely follow-up requirement arrived?

## Follow-up drills

For any design above, adapt to one of these changes without restarting:

- The application has multiple concurrent users.
- An external dependency can time out after an operation may have completed.
- A second policy or provider must be supported.
- A new business rule changes one lifecycle transition.

State the affected invariant or boundary first. Update the smallest relevant
part of the design, then revisit the scenario and tests that changed.
