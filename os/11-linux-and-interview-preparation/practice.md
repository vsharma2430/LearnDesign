# Linux and Interview Preparation: Practice and Answer Key

1. **What does `fork` return in parent and child?**
   - **Answer:** Child 0; parent the child's PID; -1 on error.
2. **What does `execve` change and preserve?**
   - **Answer:** Replaces process image; PID and explicitly surviving descriptors/attributes remain according to flags.
3. **What is a zombie process?**
   - **Answer:** A terminated child not yet reaped; it retains exit status/process-table entry.
4. **Which IPC is a byte stream with no application message boundaries?**
   - **Answer:** A pipe.
5. **Why does a daemon need a service manager?**
   - **Answer:** For supervised restart, logging, dependency, and shutdown behavior.

**Commands exercise:** For a hung process, identify PID, open files/sockets, system calls, memory faults, and service logs.

- **Answer:** `ps`/`top` or `/proc`, `lsof`/`ss`, `strace`, `perf`, `/proc/PID/status`, and `journalctl`/logs.

**Shell exercise:** Design `cmd1 | cmd2 | cmd3` with error propagation. Explain closing unused pipe ends in parent/children.
