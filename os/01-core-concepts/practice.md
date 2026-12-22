# Core Concepts: Practice and Answer Key

## Part A: Short answer

1. **Define policy and mechanism. Give one OS policy/mechanism pair.**
   - **Answer:** Policy chooses the desired behavior; mechanism implements it. A scheduling policy may prefer interactive tasks, while context switching is the mechanism.
2. **Why is a process unable to execute an arbitrary privileged instruction?**
   - **Answer:** Privilege mode and hardware instruction restrictions prevent user code from directly controlling global resources.
3. **What is the difference between a system call and an ordinary function call?**
   - **Answer:** A system call crosses the CPU protection boundary into a validated kernel entry point; an ordinary call stays within the selected protection context.
4. **Name one advantage and one disadvantage of microkernel architecture.**
   - **Answer:** Advantage: smaller kernel trusted core and isolated services. Disadvantage: more IPC and boundary crossings.
5. **Who starts the first user-space process, and why is that process important?**
   - **Answer:** The kernel starts it after core initialization. It starts and supervises system services and provides the user session environment.

## Part B: Concept mapping

| Situation | Best OS role or mechanism | Why |
|---|---|---|
| Application needs current disk data | File-system interface/system call | Controlled access and persistence |
| Keyboard produces input | Interrupt and device driver | Hardware requests processor attention |
| Two programs need isolated memory | Virtual address spaces/page tables | Prevents direct access across address spaces |
| Ten services need to initialize independently | Init/system manager | Process creation and service supervision |

**Exercise:** For each situation, explain where kernel work ends and library/application work begins.

## Part C: Debugging exercises

1. **A small program fails only because it attempts `outb` (an x86 I/O instruction).** Explain the expected result and a safe alternative.
   - **Answer:** In user mode, privileged I/O should fault or be denied. It should request supported device operations through the driver/kernel API.
2. **A server makes 100,000 tiny `write` calls instead of one buffer of 100,000 bytes.** Identify likely costs and a correction.
   - **Answer:** Each call can trigger copying and a kernel boundary; batching, buffering, or vectored I/O may reduce overhead.
3. **A reboot enters firmware but never reaches the login prompt.** Place possible faults in the boot sequence.
   - **Answer:** Check bootloader selection/loading, kernel and initrd, kernel logs/device initialization, and init/system-manager failure.

## Part D: Open-design prompt

Design a minimal OS for a temperature sensor that must record one sample every 10 ms. Decide the kernel size, scheduling model, I/O mechanism, and boot failure behavior.

- **Model answer:** A small monolithic or tightly integrated RTOS can provide a bounded interrupt handler and fixed/deadline-capable scheduler. DMA or a timer interrupt collects samples; a ring buffer defers noncritical work. Boot checks verify memory and storage, and a watchdog safely restarts or enters degraded mode.
