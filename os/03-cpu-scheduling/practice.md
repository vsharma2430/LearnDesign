# CPU Scheduling: Practice and Answer Key

1. **At time 0, P1 (burst 8) and P2 (burst 3) arrive. P1 arrived first. Compare FCFS and SJF completion order.**
   - **Answer:** FCFS: P1 then P2, turnaround 8/11. SJF: P2 then P1, turnaround 3/11.
2. **What is the convoy effect?**
   - **Answer:** One long task precedes many short tasks, delaying overall waiting time and interactive response.
3. **Does SRTF preempt for every shorter arrival?**
   - **Answer:** Yes, under an ideal SRTF policy, if an arrival has fewer remaining units than the running task.
4. **Why are quantum and burst length related?**
   - **Answer:** A quantum shorter than typical CPU bursts causes more switches; much longer than bursts approximates non-preemptive behavior.
5. **How should a priority scheduler avoid starvation?**
   - **Answer:** Age waiting tasks or enforce minimum shares/fairness.

**Gantt exercise:** P1 and P2 arrive at 0, P1 burst 6, P2 burst 2, quantum 3. Show RR: P1[0-3], P2[3-5], P1[5-8]. Turnaround: P1=8, P2=5.

**Design prompt:** Choose a policy for an audio DSP process and a nightly compiler. Explain preemption, priority, deadline, and isolation tradeoffs.

- **Model answer:** Give the audio task a real-time/deadline reservation and bounded memory/I/O; use normal policy for compiler work. Admission control prevents overload. Never sacrifice all compiler fairness forever.
