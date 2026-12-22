# Deadlocks: Practice and Answer Key

1. **List and explain the four necessary conditions.**
   - **Answer:** Mutual exclusion, hold-and-wait, no preemption, and circular wait.
2. **Is a cycle always a deadlock if resources have multiple instances?**
   - **Answer:** No. A waiter may later receive an available instance of another resource and finish.
3. **How does ordered locking prevent circular wait?**
   - **Answer:** Every task acquires shared locks in the same partial/global order, preventing a cycle.
4. **What is the difference between safety and liveness?**
   - **Answer:** Safety asks that no deadlock be reachable under assumptions; liveness asks that tasks eventually make progress. A denied risky request may preserve safety but delay progress.

**Banker's exercise:** Available=(2,1); P1 allocation=(1,0), need=(1,1); P2 allocation=(0,1), need=(1,0). Find a safe sequence.

- **Answer:** P2 first: P2 need (1,0) <= (2,1); release (0,1), Available=(2,2). P1 need (1,1) <= (2,2); safe sequence P2,P1.
