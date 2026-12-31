# Operating System Core Concepts

## Chapter orientation

> **The central question:** How does the operating system turn limited hardware resources into isolated, dependable abstractions for applications?

Trace each resource from its hardware mechanism to the policy and system-call API that applications use. Pay attention to privilege boundaries, failure effects, and the cost of crossing between user and kernel modes.

## 1. What an operating system is

An **operating system (OS)** is the privileged software layer that manages hardware, arbitrates resource use, and provides applications with stable abstractions. Hardware supplies CPU, memory, devices, and storage; the OS supplies processes, virtual memory, files, sockets, and protection.

The OS has two views:

- **Policy:** which program gets a CPU, which memory page is replaced, or when a write reaches disk.
- **Mechanism:** context switching, page tables, device drivers, locks, or interrupt handlers.

A useful design keeps policies changeable while mechanisms remain efficient and correct.

## 2. OS functions

| Function | Responsibility | Example |
|---|---|---|
| Process management | Create, schedule, isolate, and terminate execution | A shell starts a compiler |
| Memory management | Allocate address spaces and protect them | One process cannot overwrite another |
| Storage management | Organize, cache, and protect persistent data | Open/write/close a file |
| I/O management | Route interrupts and coordinate devices | Keyboard input and network packets |
| Resource allocation | Prioritize or account for shared hardware | CPU quotas and disk bandwidth |
| Security and accounting | Authenticate, authorize, audit | File permissions and usage logs |

The OS also provides a **virtual machine**: applications need not depend directly on exact hardware details.

## 3. Types of operating systems

- **Batch:** jobs execute with little interactive control; throughput may dominate latency.
- **Time-sharing:** quickly interleaved sessions give many users responsiveness.
- **Real-time:** correctness includes deadlines. Hard real-time systems must bound failure, while soft real-time systems tolerate occasional misses.
- **Embedded:** small trusted firmware-like systems may optimize predictability, power, or size.
- **Distributed:** machines coordinate through messages and have no single shared clock or perfect failure view.
- **Single- versus multi-user:** describe isolation and identity, not merely whether one process or several may run.

MacOS/iOS, Linux, Windows, BSD, and Unix-like systems can overlap these categories.

## 4. Architecture overview

```mermaid
flowchart TB
    App[Applications] --> Lib[Libraries]
    Lib --> API[System-call API]
    API --> K[Kernel]
    K --> D[Device drivers]
    D --> HW[Hardware]
```

Common architectural styles include:

| Style | Advantage | Cost |
|---|---|---|
| Monolithic kernel | Fast internal calls, mature code paths | A bug can compromise the whole kernel |
| Microkernel | Small trusted core and strong isolation | More IPC and context-switch overhead |
| Hybrid | Practical combination of subsystem placement | Complexity and blurred boundaries |
| Exokernel | Applications control hardware policy | Interfaces and application complexity |

Architecture is not the only security boundary: access control, isolation, cryptography, and configuration also matter.

## 5. Kernel basics

The kernel executes in a privileged CPU mode and owns global resources. It runs in several contexts:

- **Process context:** a system call or other work initiated by a task.
- **Interrupt context:** hardware notification that must be serviced promptly.
- **Deferred work:** bottom halves/workqueues perform less time-critical interrupt follow-up.

The kernel may expose services through system calls, traps, interrupts, or platform-specific APIs.

## 6. User space versus kernel space

User mode has restricted instructions and memory access. Kernel mode can execute privileged instructions and access protected hardware state.

This separation protects correctness and security, but crossing the boundary costs work. A server's excessive system calls or a chatty IPC protocol can spend significant CPU transitioning between modes or copying data.

| Property | User space | Kernel space |
|---|---|---|
| Privilege | Restricted | Privileged |
| Memory | Process-specific mappings | Shared kernel and mappings |
| Failure effect | Usually process death | Often system instability or crash |
| Typical code | Apps, libraries, daemons | Scheduler, virtual memory, drivers |

## 7. System calls

A **system call** is a controlled entry into the kernel. For example, `open("log", O_WRONLY)` validates a path, performs permission checks, and returns a descriptor:

1. User code places arguments and a call number in the ABI-defined location.
2. A CPU trap switches to kernel mode.
3. The kernel dispatches and validates the request.
4. Kernel work occurs; the return value and an error code/status are returned.

Typical categories are process control, file and device control, memory management, networking, and IPC.

Do not use "system call" and "library call" interchangeably: `printf` may buffer and later call `write`; `malloc` is a library allocator that may obtain memory using system calls.

## 8. Boot process basics

```mermaid
flowchart LR
    F[Firmware] --> B[Bootloader]
    B --> K[Kernel]
    K --> I[Kernel initialization]
    I --> U[Init/manager]
    U --> S[Services and login]
```

On a typical system, firmware performs low-level hardware checks and loads a bootloader. The bootloader locates and starts the kernel. The kernel initializes CPU, memory, interrupts, devices, virtual memory, drivers, and core subsystems, then starts the first user-space process (commonly `init` or a system manager). That process starts daemons, networking, login, and applications.

Boot behavior varies by firmware (BIOS/UEFI), partition format, boot configuration, and OS. Secure boot additionally authenticates boot components.

