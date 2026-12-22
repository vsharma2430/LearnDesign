# Synchronization and Concurrency: Practice and Answer Key

1. **Give a real lost-update example.**
   - **Answer:** Two threads read a shared balance of 100, each add 20, and both store 120 instead of 140.
2. **When is a spinlock inappropriate?**
   - **Answer:** On a uniprocessor for a long critical section, in code that can sleep, or where the holder is preempted and all others spin.
3. **What is the difference between a mutex and a binary semaphore?**
   - **Answer:** A mutex protects and is generally owner-released; a binary semaphore is a two-state event/synchronization primitive and ownership is less inherent.
4. **Why recheck a condition variable predicate in a loop?**
   - **Answer:** To handle spurious wakeups, another thread changing the state, and missed/lost notification assumptions.
5. **Name two deadlock strategies for dining philosophers.**
   - **Answer:** Limit concurrent diners or enforce an ordering/waiter that prevents circular wait.

**Exercise:** Implement bounded producer-consumer in pseudocode with a lock and condition variables. State ordering for acquire/release and where lost wakeups occur.

- **Model answer:** Lock, while queue empty wait, dequeue, notify producers, unlock. Producers similarly lock, while full wait, enqueue, notify consumers. Use the same lock for predicate and state changes.
