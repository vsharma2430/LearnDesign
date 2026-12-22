# Linux and Interview Preparation: Technical Interview Mock

**Q1. Why use `fork` and `exec` instead of one process-spawn call?**

**Answer:** The Unix split is composable: fork isolates descriptor/state setup and exec replaces the image. `posix_spawn` exists for efficient one-call cases.

**Follow-up: What is a subtle descriptor bug?**

**Answer:** Keeping the wrong ends open prevents EOF or pipes leak descriptors. Set close-on-exec and close unused ends explicitly.

**Q2. A server has 100 zombie entries. What is wrong?**

**Answer:** The parent is not reaping children. Inspect wait handling and signal delivery; fix parent or subreaper lifecycle.

**Q3. You need a daemon to survive reboot and restart on failure. What do you configure?**

**Answer:** A system service unit/manager with boot enablement, restart policy, user, filesystem paths, dependencies, logging, and resource limits.

**Q4. An interviewer asks whether Linux threads are processes. Answer.**

**Answer:** Linux schedules threads and processes as tasks, and threads share process resources; they are kernel task units in a thread group. The exact POSIX abstraction is thread.

**Q5. A pipeline hangs because `tail -f` never sees EOF. Diagnose.**

**Answer:** A process is keeping the pipe write end open or the producer is still running. Track file descriptors and close all unused writer ends.
