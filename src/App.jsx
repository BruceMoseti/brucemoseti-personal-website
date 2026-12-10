import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Mail } from 'lucide-react'
import BrandIcon, { LinkedInIcon } from './components/BrandIcon'
import TechStrip from './components/TechStrip'
import CustomCursor from './components/CustomCursor'
import SmoothScroll from './components/SmoothScroll'
import Preloader from './components/Preloader'
import Magnetic from './components/Magnetic'
import BruceLLM from './components/BruceLLM'
import './App.css'

const MotionDiv = motion.div
const MotionP = motion.p
const MotionH1 = motion.h1
const MotionArticle = motion.article
const MotionLi = motion.li

const portraitUrl = `${import.meta.env.BASE_URL}bruce.png`
const linkedInUrl = 'https://www.linkedin.com/in/bruce-moseti-9553172a9/'
const githubUrl = 'https://github.com/BruceMoseti'
const emailUrl = 'mailto:brucemosetie@gmail.com'
const repoUrl = 'https://github.com/BruceMoseti/brucemoseti-personal-website'

const navItems = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#work' },
  { label: 'Publications', href: '#publications' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const shot = (file) => `${import.meta.env.BASE_URL}projects/${file}`
const logo = (file) => `${import.meta.env.BASE_URL}logos/${file}`
const paper = (file) => `${import.meta.env.BASE_URL}papers/${file}`

const irrigationRepoUrl = 'https://github.com/BruceMoseti/Real-Time-IoT-Irrigation-Monitoring-Control-System'
const irrigationPaperUrl = paper('solar-powered-smart-irrigation-ucnj-urj-vol7-no1.pdf')

const projects = [
  {
    title: 'Atlas',
    tagline: 'A fault-tolerant job scheduler that counts its own duplicate executions',
    year: '2026',
    image: shot('atlas.webp'),
    stack: ['Go', 'gRPC', 'Protobuf', 'SQLite', 'Distributed systems'],
    summary:
      'Atlas takes jobs with CPU and memory requirements, places them across a fleet of worker machines, and keeps them running when the machines, processes and network underneath them fail. Plenty of systems call themselves fault tolerant without saying which faults, how quickly they are detected, or what recovery costs. This one states its guarantees precisely enough that they could be proven wrong, then builds the machinery that tries to prove them wrong.',
    theProject:
      'The constraint every scheduler has to confront is that a distributed system cannot tell a worker that died before doing the work from one that died after. Atlas resolves that honestly — at-least-once execution with attempt-scoped leases, idempotent control-plane operations, and a stale-write rejection path — and then measures the duplicate executions that result instead of claiming there are none. Nine invariants are stated formally, checked mechanically against the database after every test run, and gated in CI under randomized SIGKILL, SIGSTOP, scheduler restarts and replayed RPCs.',
    technical: [
      '50 injected faults, zero jobs lost: 3,000 of 3,000 completed across 24,484 audited transitions',
      '16 duplicate executions observed and published, because that is what at-least-once means',
      'Least-loaded placement at 4.5× lower mean queue wait than round-robin on an identical seed',
      '21 µs placement decisions at 10,000 workers — roughly 47,000 per second on one core',
      'Bucketed-deque queue: 159 ns pops at depth 100, 166 ns at depth 100,000',
      '107 tests, 26 of them against real gRPC, SQLite and worker processes, all race-clean',
    ],
    thoughts:
      'The most useful result was a feature working against itself. Priority aging exists so batch jobs do not starve, and it has a cap so aging cannot swamp priority outright. But once every queued job has waited long enough to saturate that cap, both classes sit at the same effective priority and the scheduler collapses back to FIFO — the cap is not a safety rail on aging, it is the dial that decides how much aging you actually get. I would not have found that by reasoning about it, only by running the orderings side by side.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/Atlas' }],
    accent: 'cue',
    media: 'grid',
  },
  {
    title: 'Digital Logic Verification',
    tagline: 'Four hardware designs, and the machinery that proves they are right',
    year: '2026',
    image: shot('digitallogic.webp'),
    stack: ['SystemVerilog', 'Verilog', 'C++', 'Verilator', 'Icarus Verilog', 'Yosys'],
    summary:
      'Software can be patched after it ships; a chip cannot. This is four digital circuits — an ALU, a synchronous FIFO, and a FIR filter built two different ways — along with a test suite that attacks them from four independent angles and a check that the test suite would actually catch a real bug.',
    theProject:
      'The four angles are chosen so they would not fail the same way: hand-worked cases tied to the specification, an independent C++ model compared against the 8-bit ALU across all 1,048,576 input combinations, randomised FIFO traffic checked against a reference queue on every cycle, and assertions that must hold continuously. Then nine realistic bugs are planted one at a time and the tests are required to fail — all nine are caught, and the report names which mechanism caught each. Synthesis and a static timing analyser I wrote myself turn each design into gates and find its slowest path.',
    technical: [
      'Exhaustive proof of the 8-bit ALU: 1,048,576 of 1,048,576 combinations correct',
      'Mutation testing with nine planted bugs, all nine caught',
      'Constrained-random FIFO traffic that fails unless it reaches the hard cases',
      'Static timing analyser written from scratch, checked on hand-calculable circuits',
      'Verilator against Icarus Verilog on the same seed: identical results, 19.7× faster',
      'Entirely free, open-source tooling — no vendor licence anywhere in the flow',
    ],
    thoughts:
      'The part worth writing down is the part I got wrong. I pipelined the FIR filter expecting a clear speedup and measured it slower, 1.42 ns against 1.12. Synthesis had quietly merged eight multiplications into one structure ending in a single addition, and my register cut forced eight separate additions instead. Then it turned out the baseline was wrong too: it only measured paths between registers, and the real critical path started at an input pin. Measured properly the pipeline does win, 2.43 ns to 1.42, for 16.5% more area. One design mistake and one measurement mistake, and the measurement mistake was by far the more dangerous.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/Digital-Logic-Design-Verification' }],
    accent: 'cue',
    media: 'grid',
  },
  {
    title: 'QuantForge',
    tagline: 'A historical order-book replay that tests whether tail latency changes a fill',
    year: '2026',
    image: shot('quantforge.svg'),
    imageAlt: 'Share of 30,000 captured delays that exceed each threshold, with the median and p99 marked',
    stack: ['Python', 'Limit order books', 'Market microstructure'],
    summary:
      'If the median delay holds steady but the slowest orders arrive much later, do their fills change? In a replay of one AAPL session, p99 delay rose from 10.50 µs to 1.82 ms. Of 23,398 paired order decisions, only six had a different fill price, and none had a different executed quantity.',
    theProject:
      'The replay keeps the decision time, side, size and recorded order book the same. Each delay determines which snapshot the order sees on arrival. It takes the displayed liquidity it can reach and cancels the rest. That makes it possible to separate the costs of crossing the spread, arriving later, paying fees and leaving shares unfilled.',
    technical: [
      '301,586 book transitions audited against the recorded messages without a mismatch',
      'Three delay policies on paired orders: fixed median, sampled timings and the same samples capped at the trace p99',
      'Exact timestamps and price ticks distinguish a change in execution price from a change in share count',
    ],
    thoughts:
      'Capping the tail cut the maximum applied delay from 3.11 ms to 1.91 ms without changing a fill. The difference only matters when an order sees different executable liquidity. The timings come from synthetic feed traffic, so this is a controlled replay of one session, not a measurement of live order routing.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/QuantForge' }],
    accent: 'cue',
    media: 'chart',
  },
  {
    title: 'Atlas Compute',
    tagline: 'A standalone Llama runtime that allocates KV cache as requests grow',
    year: '2026',
    image: shot('atlas-compute.svg'),
    imageAlt: 'KV tensor storage for three prompt lengths, comparing 16-token pages with fixed 512-token slots',
    stack: ['Python', 'PyTorch', 'Llama', 'SafeTensors'],
    summary:
      'Atlas Compute runs a Llama decoder with a bounded pool of reusable attention-cache pages. In a CPU study of three live prefixes, the pages used 18.4 MB of KV storage versus 70.8 MB for fixed slots. The decoder also matched all 36 greedy token IDs tested against the Transformers reference.',
    theProject:
      'Prefill stores the prompt’s attention keys and values. Each decode step appends only the new token’s projections rather than recomputing the prefix. Each sequence reserves pages before writing, keeps its own mapping and returns its pages to the pool on close.',
    technical: [
      '16-token pages compared with fixed 512-token slots for prefixes of 31, 94 and 257 tokens',
      'CPU validation checks last-token logits at each step, with a maximum absolute difference of 5.34 × 10⁻⁵',
      'Capacity and reuse tested separately from the GPU placement simulation, which uses assumed timings',
    ],
    thoughts:
      'The 74% reduction is in KV tensor storage for this workload, not total memory or latency. Returning a page makes it available to another request, but the backing tensor stays allocated. Attention still gathers the pages, so the storage result alone does not imply faster decode.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/Atlas-Compute' }],
    accent: 'sun',
    media: 'chart',
  },
  {
    title: 'FlashBus',
    tagline: 'A low-latency event broker built around the p99.9, not the average',
    year: '2026',
    image: shot('flashbus.webp'),
    stack: ['C++20', 'Boost.Asio', 'Lock-free SPSC', 'GoogleTest', 'Python', 'CMake'],
    summary:
      'Message brokers are usually tuned for average throughput. In anything latency-sensitive — market-data distribution, telemetry fan-out, anywhere a stalled consumer must not stall the rest — what matters is the p99.9, and what ruins it is allocation on the hot path, lock contention, syscalls per message, and unbounded queues that turn overload into a crash. FlashBus is a broker built the other way round: 11.8 µs p50 and 13.9 µs p99 end to end over real TCP sockets, with zero heap allocation once it is running.',
    theProject:
      'Events move from publishers to subscribers over TCP through lock-free single-producer/single-consumer ring buffers, a 32-byte binary wire protocol, and bounded queues everywhere. There is no multi-producer queue anywhere in the system — extra publishers scale by getting an ingress ring each — which makes single-writer ownership a correctness constraint rather than a performance note. The zero-allocation claim is verified by a counting operator new across a 300-second, 90-million-event soak rather than asserted, and the whole engine runs clean under ASan, UBSan and TSan.',
    technical: [
      '11.8 µs p50 / 13.9 µs p99 across encode, two socket hops, routing, fan-out and decode',
      'Zero heap allocations over a 300-second, 90-million-event run, with nothing dropped',
      '13–144× lower p99 than a mutex-and-queue baseline, flat across a 32× payload range',
      '1.6 M events/s fanned out to four subscribers with no loss; 5.19 M msg/s broker ceiling',
      '91 tests in 8 suites across 4 sanitizer configurations in CI, including protocol fuzzing',
      'Latency figures drawn from histogram buckets by script, with no hard-coded data in the plots',
    ],
    thoughts:
      'Two things from this one stuck. ASan found a real out-of-bounds write that every unsanitised run had passed over — the suite was green and the bug was there the whole time. And a steady_clock read costs 24.5 ns on this host, which is about what an SPSC handoff costs, so any benchmark timing the handoff is partly timing the clock; those run twice, once with no clock in the loop. For the same reason I make no microarchitectural claims anywhere in the repository, because this host has no PMU and I would only be guessing.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/FlashBus' }],
    accent: 'root',
    media: 'bars',
  },
  {
    title: 'KernelForge',
    tagline: 'A GPU kernel autotuner that never ranks an unverified kernel',
    year: '2026',
    image: shot('kernelforge.webp'),
    stack: ['Python', 'Triton', 'CUDA', 'PyTorch', 'PTX', 'SQLite'],
    summary:
      'A Triton or CUDA kernel’s performance is decided almost entirely by five integers — tile shape, warp count, pipeline depth — and the right values depend on both the problem shape and the specific GPU. KernelForge generates those configurations from the properties of the attached device, rejects the ones the hardware cannot run with a stated reason for each, verifies every survivor against a PyTorch reference before timing it, and caches the winner so a serving process never re-tunes.',
    theProject:
      'The ordering matters more than it sounds. A tuner that ranks on latency alone will happily select a kernel whose boundary mask is broken, because skipping work is fast. So verification is a separate pass that runs before the benchmark loop, and no code path reaches the ranking without passing it — a structural property rather than a matter of care. A 432-point GEMM grid reduces to 180 feasible and 48 measured candidates with every rejection attributed to a named rule, and the rules are split into hardware limits and efficiency heuristics so the judgement calls are not dressed up as physics.',
    technical: [
      'Search space derived from device limits, so the filters transfer across GPUs',
      'Correctness gate before ranking: a wrong configuration is recorded with its error, never timed',
      'Kernels lowered to PTX for sm80 and sm90 in ordinary CPU CI, with MMA selection asserted from the PTX',
      '482 tests, 293 of them GPU-gated and skipped with a stated reason',
      'Bias and GELU folded into the GEMM epilogue: DRAM traffic falls from 548 to 204 MiB',
      'Arithmetic intensity reported against the device ridge point, so a memory-bound shape is called finished',
    ],
    thoughts:
      'The decision I am most comfortable defending is the one that leaves numbers out. This was built on a machine with no GPU, so rather than quote latencies measured somewhere I could not re-run, the repository ships the measurement apparatus and no latency figures at all — every number is produced on your own hardware and stamped with the GPU, driver, CUDA, PyTorch and Triton versions it came from. Triton and clang will both lower a kernel to PTX for a named architecture with no driver present, which makes instruction-level correctness an ordinary CI check and meant the interesting verification did not need a device either.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/KernelO' }],
    accent: 'sun',
    media: 'bars',
  },
  {
    title: 'ContextForge',
    tagline: 'RAG over your own documents, with answers that cite their source',
    year: '2026',
    image: shot('contextforge.webp'),
    stack: ['Python', 'FastAPI', 'Next.js', 'Postgres + pgvector', 'Celery', 'TypeScript'],
    summary:
      'ContextForge lets you ask questions about your own documents and get answers that point back to the exact sentence they came from. I built it because most document tools give you an answer with no way to check it.',
    theProject:
      'Upload a PDF and it gets parsed, split along its own structure, embedded, and indexed. When you ask a question, retrieval finds candidate passages, a reranker orders them, and the answer is written only from those passages — with citations that resolve to precise offsets, so clicking one highlights the source instead of making you search for it. The whole stack runs offline by default.',
    technical: [
      'FastAPI service with Celery workers for ingestion and retrieval',
      'Postgres with pgvector for embeddings and hybrid search',
      'Reranking stage to order candidate passages before answering',
      'Next.js reader that highlights cited spans in the original document',
      'Labelled evaluation set behind the published numbers',
    ],
    thoughts:
      'The interesting engineering here wasn’t the model — it was everything around it. Chunking documents along their real structure, keeping character offsets intact through the whole pipeline, and reporting what ingestion actually did instead of showing a spinner. I wanted a system where a skeptical reader could always check the work.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/contextforge' }],
    accent: 'cue',
    media: 'grid',
  },
  {
    title: 'Pocket Physics',
    tagline: 'Billiards simulated properly, then made 7,600× cheaper — and playable in a browser tab',
    year: '2026',
    image: shot('cueai.webp'),
    stack: ['Python', 'C++', 'PyTorch', 'ONNX', 'JavaScript', 'NumPy'],
    summary:
      'A physics simulator for billiards, a closed-form solution that replaces it, and a learned model that corrects what the closed form misses. Predicting where the balls come to rest costs about 4.6 seconds a shot by numerical integration; this gets it to 0.60 ms — and, more usefully, tells you in advance which of its own predictions to trust. There is a browser game against a search-based bot running the same physics.',
    theProject:
      'The browser is not running a lookalike engine. The JavaScript physics is a hand port of the Python simulator, and the port is measured rather than asserted: 35 reference shots — draw, follow, english off two rails, thin cuts, full sixteen-ball breaks — are replayed in Node and compared ball by ball against the Python run, with a worst disagreement of 1.2 × 10⁻³ mm. CI runs that check on every push and refuses to deploy the page if the two drift apart. The opponent is a search rather than a learned model: it solves every ball-and-pocket pair in closed form, discards what is blocked, and spends its whole budget simulating the survivors.',
    technical: [
      'Closed-form solver plus a learned residual: 0.60 ms a shot against 4.6 s of integration',
      'Parity harness replaying 35 reference shots from Python in the browser, checked in CI',
      'Twenty headless bot-versus-bot games asserting no two balls ever share space',
      'Real-cursor interaction tests for pointer capture, drag threshold and keyboard focus',
      'A live inspector tracing cue-ball speed against contact-point slip mid-shot',
      'Plays from a single offline HTML file, with no server and no build step',
    ],
    thoughts:
      'The result I keep coming back to is the one that looks worst. Gradient boosting posts the higher R², but it gets there by hedging toward the middle of the table on shots nobody can predict, and pays 64 mm for it on the shots that actually matter. The residual formulation wins where physics is nearly sufficient and loses where a collision has to be modelled, because it is anchored to a baseline with no ball-ball contact model at all. Splitting the average apart to see that was worth more than any improvement to the number itself.',
    links: [
      { label: 'Play it', href: 'https://brucemoseti.github.io/cueai/#play' },
      { label: 'Github Repo', href: 'https://github.com/BruceMoseti/cueai' },
    ],
    accent: 'cue',
    media: 'orbit',
  },
  {
    title: 'CutoutML',
    tagline: 'Background removal served as a job queue, with benchmarks behind every claim',
    year: '2026',
    image: shot('cutoutml.webp'),
    stack: ['Python', 'FastAPI', 'Celery', 'PyTorch', 'ONNX Runtime', 'TensorRT'],
    summary:
      'CutoutML is an image and video background removal service built the way a real inference system has to be built: an API in front, model workers behind it, and a benchmark harness that measures every performance claim.',
    theProject:
      'A FastAPI control plane accepts jobs and hands them to Celery workers that keep models resident in memory. A pluggable model registry spans PyTorch, ONNX Runtime, and TensorRT so the same job can run on different backends. The web studio compares a cutout against its original and shows the job’s own record — device, precision, resolution, and wall clock.',
    technical: [
      'FastAPI control plane with a Celery job queue',
      'Model registry spanning PyTorch, ONNX Runtime, and TensorRT',
      'Alpha-matting output rather than hard binary masks',
      'Benchmark harness that generates every number in the docs',
      'Docker Compose setup with a CPU path that needs no GPU',
    ],
    thoughts:
      'I wanted to find out what it actually takes to put a segmentation model behind an HTTP API and have it survive contact with reality. The model turned out to be the easy part. Queueing, memory, precision, and honest measurement were where the real work was, and building the benchmark harness first kept me from fooling myself.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/cutout-ml' }],
    accent: 'sun',
    media: 'bars',
  },
  {
    title: 'GridPulse',
    tagline: 'Regional electricity demand, measured against the forecast it was meant to follow',
    year: '2026',
    image: shot('gridpulse.webp'),
    stack: ['Python', 'pandas', 'FastAPI', 'PostgreSQL', 'Next.js', 'TypeScript'],
    summary:
      'GridPulse tracks how much electricity a U.S. region is using right now, how far that sits from what was forecast a day earlier, and how fast it is changing. I built it because electricity can’t be stored at grid scale, which makes the gap between forecast and reality one of the few numbers that says how a grid is genuinely holding up.',
    theProject:
      'Hourly readings for six grid operators arrive from the EIA API as separate demand, forecast, generation and interchange series. A Python pipeline validates them, pivots them into one row per region-hour, and upserts them into PostgreSQL. Because the four series are published on different lags, that upsert coalesces incoming values against stored ones — otherwise re-running over a window erases figures that hadn’t been published the first time. FastAPI computes peak load, load factor, ramp rate and forecast error in SQL, and the dashboard plots actual demand against the day-ahead forecast. The demo runs on generated data so it works without an API key.',
    technical: [
      'Ingestion split as fetch, validate, transform, load',
      'Schema keyed region-then-hour so one index serves every query',
      'Idempotent coalescing upserts, so scheduled re-runs never lose data',
      'Peak, load factor, ramp rate and forecast error computed in SQL',
      'Pipeline verified against a recorded API payload, so tests need no network',
    ],
    thoughts:
      'Coming from electrical engineering, I liked that the interesting figures here aren’t the demand number everyone quotes but the derived ones — how far the forecast missed, how steeply load is ramping. The engineering lesson turned out to be about time rather than data: because the four series arrive on different schedules, my first upsert quietly deleted values I had already collected, so the pipeline looked idempotent and wasn’t. Writing the test that caught it changed how I think about re-running anything against a source that is still moving.',
    links: [
      {
        label: 'Github Repo',
        href: 'https://github.com/BruceMoseti/energy-grid-performance-dashboard',
      },
    ],
    accent: 'sun',
    media: 'grid',
  },
  {
    title: 'PerfSim',
    tagline: 'A CPU and memory model that names the bottleneck, then measures the fix',
    year: '2026',
    image: shot('perfsim.webp'),
    stack: ['C++20', 'Python', 'CMake', 'pandas', 'matplotlib'],
    summary:
      'PerfSim is a configurable model of a CPU, its caches and its main memory, together with the tooling to run architecture experiments against it. Given a workload and a hypothetical machine, it says which bottleneck is limiting performance and what change would improve it most.',
    theProject:
      'Two workloads can look identical in a cache simulator and still need completely different hardware. Random access and pointer chasing both miss L1 on more than 99.5% of accesses and both wait about 185 cycles for memory, yet one takes 16 times longer to do the same work. The difference is overlap: random access sustains 16 misses in flight, pointer chasing sustains exactly one, because each load’s address is the previous load’s result. Quadrupling the miss-handling registers is worth +176% to the first and +0.0% to the second. Hit rates cannot tell them apart, so the model is built around overlap — and rather than stopping at a diagnosis, it runs each candidate change and reports the measured effect.',
    technical: [
      'C++20 simulator with a Python layer for experiments, analysis and plots',
      'Ten parameter sweeps, 372 simulations, in about 18 seconds',
      'Ranked hardware changes, each with its measured IPC delta and new bottleneck',
      'Validated against the host machine, including where the model visibly fails',
      '39 unit tests, run in CI on every push',
    ],
    thoughts:
      'What I took from this is that hit rate, the metric everyone quotes for caches, is close to useless on its own. Two workloads with the same hit rate and the same memory latency differed by 16× in runtime, and the entire gap was memory-level parallelism. I also made the validation report where the model disagrees with real hardware rather than only where it agrees, because a simulator whose limits you cannot see is one you should not trust.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/CPU-Systems-Performance-Simulator' }],
    accent: 'root',
    media: 'bars',
  },
  {
    title: 'ForgeIDE',
    tagline: 'A collaborative cloud IDE that runs your project in the browser',
    year: '2026',
    image: shot('forgeide.webp'),
    stack: ['TypeScript', 'Next.js', 'Monaco', 'Yjs CRDT', 'WebSockets', 'Fastify'],
    summary:
      'ForgeIDE is a real-time collaborative development environment. Several people open the same project, type in the same file, and see each other’s cursors — then press Run and the project builds and serves itself without any of their code executing on a server.',
    theProject:
      'Editing is synchronised with CRDTs over WebSockets, so concurrent edits converge without a central authority resolving conflicts. The run path uses an in-browser runtime, which keeps arbitrary user code off the backend entirely. I measured end-to-end propagation latency as the number of clients in a room grew, and verified that every session converged to identical document state.',
    technical: [
      'Monaco editor synchronised with Yjs CRDTs over WebSockets',
      'Fastify collaboration server with presence and room state',
      'In-browser runtime so project code never runs on the server',
      'Next.js front end in strict TypeScript',
      'Latency benchmarks across increasing room sizes',
    ],
    thoughts:
      'Collaborative editing looks simple until two people type in the same spot. CRDTs were the fun part to learn, but the harder question was the security model: letting people run code without letting them run code on my machine. Moving execution into the browser answered that, and it changed how I think about where trust boundaries belong.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/forge-ide' }],
    accent: 'root',
    media: 'grid',
  },
  {
    title: 'Rootline',
    tagline: 'Live incident intelligence, grounded in evidence',
    year: '2026',
    image: shot('rootline.webp'),
    stack: ['Python', 'React', 'TypeScript', 'Cloudflare Workers'],
    summary:
      'Rootline turns scattered operational signals into clear incident context. When something breaks, people shouldn’t have to dig through noise to find what actually matters.',
    theProject:
      'The system correlates telemetry with deployments, ranks suspect commits, and keeps every conclusion attached to the evidence behind it. Actions like rollback are gated rather than automatic, and the public demo runs against a synthetic fixture so nothing real is exposed.',
    technical: [
      'Python incident engine for correlation and ranking',
      'Evidence-oriented data model so claims stay traceable',
      'React and TypeScript operations workspace',
      'Credential-free public demo gateway over Cloudflare Workers',
      'Guarded actions rather than automatic remediation',
    ],
    thoughts:
      'This project sits between engineering and communication. Good tooling isn’t about collecting more data — it’s about helping someone understand what’s happening while they’re under pressure. I kept coming back to one rule: never show a conclusion without showing why.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/rootline' }],
    accent: 'root',
    media: 'grid',
  },
  {
    title: 'Deep Learning in Asset Pricing',
    tagline: 'Testing whether nonlinear models beat linear ones out of sample',
    year: '2026',
    image: shot('assetpricing.webp'),
    stack: ['Python', 'scikit-learn', 'XGBoost', 'PyTorch', 'statsmodels', 'pandas'],
    summary:
      'Five experiments on 374 characteristic-sorted portfolios of US stocks from 1963 to 2023, asking whether machine learning adds out-of-sample information about equity returns that a regularised linear model does not — and whether whatever survives is still there after trading costs and a correction for how many hypotheses this literature has already tested.',
    theProject:
      'An expanding-window walk-forward gives 407 out-of-sample months, and a ladder of models runs on identical data: one momentum signal, OLS, ridge, lasso, elastic net, gradient boosting, a neural network. Rank information coefficient climbs steadily up that ladder, which is the result usually reported. Paired tests on the monthly differences say something else — boosting is indistinguishable from the best linear model, and the neural network is significantly worse. What the ladder is really measuring is sparsity, not nonlinearity.',
    technical: [
      'Expanding-window walk-forward across 407 out-of-sample months',
      'Paired tests on monthly IC differences rather than headline accuracy alone',
      'Break-even transaction costs measured per model, from 18 to 42 basis points',
      'Six-factor alpha benchmarked against 212 published predictors',
      'Every raw input pinned to an immutable commit with its SHA-256 recorded',
      '98 tests, and a fresh clone that reproduces the full run',
    ],
    thoughts:
      'Two things surprised me. The first is that the model ladder tells opposite stories depending on whether you read the levels or the differences, and only the differences are a real test. The second is that my own hypothesis for one experiment was wrong: I expected the standard asset-pricing test to fall apart as the number of assets approached the number of months, and it does not — it is exact in finite samples, and what breaks is the asymptotic version people reach for instead. Writing up a hypothesis I had disproved myself taught me more than the experiments that worked.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/Deep-Learning-in-Asset-Pricing' }],
    accent: 'grid',
    media: 'bars',
  },
  {
    title: 'ParcelProof',
    tagline: 'What on-chain provenance actually costs',
    year: '2026',
    image: shot('parcelproof.webp'),
    stack: ['Solidity', 'Foundry', 'Python', 'Merkle proofs', 'EVM'],
    summary:
      'ParcelProof is a tamper-evident parcel custody ledger and, more importantly, a measurement of what it costs to run one. Cost is the real reason logistics operators don’t put custody records on-chain, so I set out to measure the curve.',
    theProject:
      'Custody events stay in an ordinary database; only the Merkle root of each batch goes on-chain. That means an operator with full write access to the database still can’t alter a delivery record without invalidating its inclusion proof. On top of that, a deterministic benchmark compares anchoring strategies on cost per event against settlement latency.',
    technical: [
      'Solidity contracts with Merkle batch anchoring, tested with Foundry',
      'Python benchmark harness measuring gas from real transaction receipts',
      'Cost and latency frontier across anchoring batch sizes',
      'Fully reproducible results, re-measured in CI on every push',
      'Pricing assumptions recorded alongside every dollar figure',
    ],
    thoughts:
      'I liked that this project had a question rather than just a feature list. Gas on the EVM is deterministic, so the measurements reproduce byte for byte — which meant I could wire CI to fail if a single number moved. Building something where the results defend themselves changed how I approach benchmarking generally.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/parcelproof' }],
    accent: 'grid',
    media: 'bars',
  },
  {
    title: 'Limit Order Book Simulator',
    tagline: 'A market making backtester built on a real matching engine',
    year: '2026',
    image: shot('lobsim.webp'),
    stack: ['Python', 'NumPy', 'Discrete-event simulation', 'Monte Carlo'],
    summary:
      'A discrete-event limit order book simulator with a price-time priority matching engine, stochastic order flow, and a Monte Carlo framework that evaluates market making strategies statistically rather than anecdotally.',
    theProject:
      'The question was simple to ask and hard to answer: under what combinations of quoted spread, volatility, and order flow imbalance does a simple market making strategy stay profitable? The framework runs 32,400 simulations across 27 market regimes with hundreds of independent seeds each, so strategy comparisons are paired on identical conditions.',
    technical: [
      'Price-time priority matching engine with Poisson order arrivals',
      'Three market making strategies, including inventory-aware quoting',
      'Monte Carlo sweeps across spread, volatility, and imbalance regimes',
      'Paired statistical comparison on shared random seeds',
      'Every published figure regenerated from scripts',
    ],
    thoughts:
      'The most useful result was the least flattering one: a naive quoter that earns the spread on every round trip still loses money most of the time. Seeing that fall out of the simulation rather than reading it in a textbook made the underlying market microstructure ideas finally click for me.',
    links: [{ label: 'Github Repo', href: 'https://github.com/BruceMoseti/lob-simulator' }],
    accent: 'grid',
    media: 'bars',
  },
  {
    title: 'Solar Energy Irrigation System',
    tagline: 'Off-grid irrigation that waters on soil-moisture feedback, and publishes what it sees',
    year: '2024',
    image: shot('solar.webp'),
    stack: ['Arduino', 'Raspberry Pi', 'Python', 'Sensors', 'Solar power'],
    summary:
      'An NSF-funded undergraduate research project: a fully automated watering system that runs entirely on solar power, decides when to water from live soil-moisture readings, and streams temperature and humidity to a real-time dashboard. Four of us built and tested the whole thing — hardware, wiring, control code, power system and data pipeline — and published the result.',
    theProject:
      'A capacitive moisture sensor array reads each pot. An Arduino compares those readings against a threshold programmed for the plant and drives the pump through a Smart Pump Shield when a pot falls below it, routing water through a five-way pipe and a DC 12 V four-way valve, then switching off once the target moisture is reached — so the system delivers what the soil needs rather than a fixed dose. A Raspberry Pi aggregates DHT22 temperature and humidity readings and publishes them to a live dashboard. A 20 W solar panel runs the system during the day and charges a 20,000 mAh battery that carries it overnight, which is what makes the design deployable with no grid connection at all.',
    technical: [
      'Arduino control logic with moisture thresholds and real-time-clock scheduling',
      'Capacitive soil-moisture sensor array and a DHT22 temperature and humidity module',
      'Raspberry Pi acquisition in Python, handling the read failures DHT22 sensors throw',
      '20 W solar panel and 20,000 mAh battery for continuous off-grid operation',
      'Published in the UCNJ Undergraduate Research Journal under NSF IRAP grant 1832425',
    ],
    thoughts:
      'This was the first project where hardware, software, documentation and a deadline all had to stay in sync, and what stuck with me is how much of the write-up ended up being about what we did not measure. We never ran a controlled comparison against manual watering, so the water saving is inferred from the literature rather than demonstrated by us. Saying that plainly in the paper was more useful than the stronger claim would have been.',
    links: [
      { label: 'Publication', href: '#publications', internal: true },
      { label: 'Github Repo', href: irrigationRepoUrl },
    ],
    accent: 'grid',
    media: 'bars',
  },
  {
    title: 'Makerspace Mechatronics',
    tagline: 'Hands-on manufacturing, electronics, and system troubleshooting',
    year: '2025',
    image: shot('makerspace.webp'),
    stack: ['Hardware prototyping', 'Electronics', 'PLC', 'Sensor integration'],
    summary:
      'Documentation and work from NJIT’s Advanced Manufacturing and Mechatronics Training Program. It covers prototyping, electronics assembly, and learning how physical systems come together in practice.',
    theProject:
      'The program emphasized building and debugging real hardware — from fabrication basics to electromechanical integration — with a focus on making things work, then understanding why they work.',
    technical: [
      'Hardware prototyping and fabrication',
      'Electronics assembly and debugging',
      'Mechatronics and sensory integration fundamentals',
      'Documentation of process and troubleshooting notes',
    ],
    thoughts:
      'Working in the makerspace reminded me how much engineering is learned by touching the problem. Software skills help, but physical systems force you to confront constraints you can’t abstract away.',
    links: [
      {
        label: 'Github Repo',
        href: 'https://github.com/BruceMoseti/NJIT-Makerspace-Advanced-Manufacturing-and-Mechatronics-Training-Program',
      },
    ],
    accent: 'root',
    media: 'grid',
  },
]

const experiences = [
  {
    company: 'NVIDIA',
    logo: 'nvidia',
    role: 'Performance Engineering Intern, Edge AI',
    kind: 'Internship',
    date: 'May 2026 — Present',
    summary: 'Performance engineering for edge AI systems.',
    bullets: [],
  },
  {
    company: 'Nokia',
    logo: 'nokia',
    role: 'Software Engineering: Optoelectronics Test Development Co-op',
    kind: 'Co-op',
    date: 'Sep 2025 — Apr 2026',
    summary: 'Software engineering for optoelectronics hardware test development.',
    bullets: [],
  },
  {
    company: 'CIBM3 Labs',
    role: 'Research Assistant',
    date: 'Jun 2025 — Sep 2025',
    summary:
      'Turned raw experiment output into structured datasets, and automated the Python workflows behind the lab’s weekly reporting.',
    bullets: [
      'Supported lab research by building structured datasets from experiments and extracting usable metrics for analysis.',
      'Automated data cleaning and analysis workflows in Python, improving turnaround time for weekly reporting.',
      'Presented research outcomes to technical and non-technical audiences.',
      'Collaborated with researchers to refine experimental objectives, success criteria, and reporting formats.',
    ],
  },
  {
    company: 'PSEG',
    logoSrc: logo('pseg.svg'),
    role: 'Software Engineer: Technical Solutions',
    kind: 'Internship',
    date: 'Jun 2025 — Aug 2025',
    summary: 'Software engineering on the technical solutions team at a New Jersey energy utility.',
    bullets: [],
  },
  {
    company: 'NJIT Makerspace',
    role: 'Advanced Manufacturing and Mechatronics Training Program',
    kind: 'Apprenticeship',
    date: 'Jun 2025 — Aug 2025',
    summary:
      'Hands-on prototyping and fabrication work across hardware development, electronics assembly, and mechatronics.',
    bullets: [
      'Hands-on prototyping and fabrication focused on hardware development, electronics assembly, and troubleshooting.',
      'Worked across sensory integration, hardware development, and mechatronics fundamentals.',
    ],
  },
  {
    company: 'STEM Success Academy',
    role: 'Student',
    kind: 'Apprenticeship',
    date: 'Jun 2025 — Jul 2025',
    summary:
      'Engineering fundamentals with an emphasis on electrical systems, circuit analysis, and electromechanical integration.',
    bullets: [
      'Studied fundamental engineering topics with emphasis on electrical systems, circuit analysis, and electromechanical integration.',
      'Prototyped and fabricated in the NJIT Makerspace, focusing on hardware, electronics assembly, and system troubleshooting.',
      'Participated in research-focused workshops on advanced manufacturing, embedded systems, automation, and applied energy systems.',
    ],
  },
  {
    company: 'Space Weather',
    role: 'AI Imaging Analysis and GPU-Accelerated Systems',
    kind: 'Internship',
    date: 'Apr 2025 — Jun 2025',
    summary:
      'Part of the NVIDIA DeepSun project. Analyzed imaging and performance datasets, then built the Python reporting tools that tracked what the analysis found.',
    bullets: [
      'Analyzed imaging and performance datasets to identify patterns, bottlenecks, and improvement opportunities.',
      'Built automated Python reporting tools to track key metrics and support research priorities.',
      'Evaluated emerging AI and GPU use cases through research, data analysis, and stakeholder feedback.',
      'Presented findings through technical and business-facing presentations.',
    ],
  },
  {
    company: 'EN-POWER GROUP',
    role: 'Mechanical Design Engineer Intern',
    kind: 'Internship',
    date: 'Dec 2024 — Jun 2025',
    summary: 'Mechanical design engineering internship.',
    bullets: [],
  },
  {
    company: 'Infusing Research as Pedagogy',
    role: 'Undergraduate Research Assistant, Solar Energy Irrigation System',
    kind: 'Apprenticeship',
    date: 'Dec 2023 — Jun 2024',
    summary:
      'Designed and tested a solar-powered irrigation system, then analyzed how it held up across test scenarios.',
    bullets: [
      'Designed and tested a system integrating sensors, control logic, and performance data collection for irrigation automation.',
      'Analyzed operational data across test scenarios to evaluate stability, efficiency, and reliability.',
      'Documented design tradeoffs and iteration results to support improvements to performance and usability.',
    ],
  },
]

const publications = [
  {
    title: 'Development of a Solar-Powered Smart Irrigation System with Real-Time Data Monitoring',
    authors: ['Roger Fortunato', 'Steven Herrera', 'Bruce Moseti', 'Kevin Noriega'],
    venue: 'UCNJ Union College of Union County, NJ — Undergraduate Research Journal',
    issue: 'Volume 7, No. 1 · Fall 2024 · pp. 34–37',
    year: '2024',
    kind: 'Peer-reviewed journal',
    summary:
      'A fully automated plant and crop watering system that runs entirely on solar power, waters from live soil-moisture readings, and streams temperature and humidity to a real-time dashboard. The paper covers the design, the build, and what the system achieved through testing — including the comparisons we deliberately did not claim to have run.',
    facts: [
      { term: 'Funding', detail: 'National Science Foundation, IRAP grant 1832425' },
      { term: 'Mentor', detail: 'Academic Specialist Nabil Kabakibi, STEM Division, UCNJ' },
      {
        term: 'My role',
        detail:
          'Co-author and one of four student researchers — the build and wiring, Arduino control logic, Raspberry Pi data acquisition, testing, and the write-up',
      },
    ],
    links: [
      { label: 'Read the Paper (PDF)', href: irrigationPaperUrl },
      { label: 'Project Repo', href: irrigationRepoUrl },
    ],
  },
]

// Marks the author's own name in a publication's author list.
const SELF_AUTHOR = 'Bruce Moseti'

// The tech strip covers the stack with logos; these are the pieces without one.
const alsoWorkingWith = [
  'CUDA',
  'TensorRT',
  'DeepStream',
  'Verilog / SystemVerilog',
  'Embedded systems',
  'Java',
  'SQL',
  'Node.js',
  'AWS',
]

const PROJECTS_SHOWN = 8

// Stands in for a logo on the employers that have no usable brand mark.
function initialsOf(company) {
  const words = company.split(/[\s-]+/).filter((word) => /[a-z0-9]/i.test(word))
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('')
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

function ProjectMedia({ project, active }) {
  if (project.image) {
    const type = project.media === 'chart' ? 'chart' : 'shot'
    return (
      <div className={`project-media type-${type} tone-${project.accent}${active ? ' active' : ''}`}>
        <img src={project.image} alt={project.imageAlt ?? `${project.title} screenshot`} loading="lazy" decoding="async" />
      </div>
    )
  }

  return (
    <div
      className={`project-media type-${project.media} tone-${project.accent}${active ? ' active' : ''}`}
      aria-hidden="true"
    >
      <div className="media-orb one" />
      <div className="media-orb two" />
      <div className="media-grid" />
      <div className="media-bars">
        <span /><span /><span /><span /><span />
      </div>
      <span className="media-wordmark">{project.title}</span>
    </div>
  )
}

// Links that point at another section of this page must not open a new tab.
function ProjectLink({ link, className = 'btn small ghost' }) {
  const external = !link.internal

  return (
    <a
      className={className}
      href={link.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      data-cursor="hover"
      data-cursor-label={external ? 'Open' : 'Jump'}
    >
      {link.label}
    </a>
  )
}

function ProjectCard({ project, index, hovered, onHover }) {
  const [open, setOpen] = useState(false)
  const panelId = `project-details-${index}`

  return (
    <MotionArticle
      className={`project-card accent-${project.accent}${open ? ' is-open' : ''}`}
      onMouseEnter={() => onHover(project.title)}
      onMouseLeave={() => onHover(null)}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: (index % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <ProjectMedia project={project} active={hovered || open} />
      <div className="project-content">
        <div className="project-body">
          <div className="project-title-row">
            <h3>{project.title}</h3>
            <span className="project-year">{project.year}</span>
          </div>
          <p className="project-role">{project.tagline}</p>
          <p className="project-summary">{project.summary}</p>

          <ul className="stack-list">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <MotionDiv
            id={panelId}
            className="project-details"
            initial={false}
            animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="project-details-inner">
              <div className="project-detail-block">
                <h4>The Project</h4>
                <p>{project.theProject}</p>
              </div>
              <div className="project-detail-block">
                <h4>Technical Overview</h4>
                <ul>
                  {project.technical.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="project-detail-block">
                <h4>Thoughts</h4>
                <p>{project.thoughts}</p>
              </div>
            </div>
          </MotionDiv>

          <div className="project-actions">
            <button
              type="button"
              className="btn small primary"
              aria-expanded={open}
              aria-controls={panelId}
              data-cursor="hover"
              data-cursor-label={open ? 'Close' : 'More'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? 'Show Less' : 'Show More'}
            </button>
            {project.links?.map((link) => (
              <ProjectLink key={`${link.label}-${link.href}`} link={link} />
            ))}
          </div>
        </div>
      </div>
    </MotionArticle>
  )
}

// Brand icon where a trademark-cleared one exists, otherwise a file dropped into
// public/logos, otherwise the company's initials.
function CompanyMark({ item }) {
  const [imageFailed, setImageFailed] = useState(false)

  if (item.logo) return <BrandIcon slug={item.logo} size={20} />

  if (item.logoSrc && !imageFailed) {
    return <img className="timeline-logo" src={item.logoSrc} alt="" onError={() => setImageFailed(true)} />
  }

  return initialsOf(item.company)
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 })
  return <MotionDiv className="scroll-progress" style={{ scaleX }} />
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [allProjects, setAllProjects] = useState(false)
  const [ready, setReady] = useState(false)
  const [hoveredProject, setHoveredProject] = useState(null)
  const [navSolid, setNavSolid] = useState(false)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.15])

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <SmoothScroll>
      <div className={`site${ready ? ' is-ready' : ''}`}>
        <Preloader onDone={() => setReady(true)} />
        <CustomCursor />
        <ScrollProgress />
        <div className="noise" aria-hidden="true" />
        <div className="blob blob-a" aria-hidden="true" />
        <div className="blob blob-b" aria-hidden="true" />
        <div className="blob blob-c" aria-hidden="true" />

        <a className="skip-link" href="#content">Skip to content</a>

        <header className={`topbar${navSolid ? ' solid' : ''}`}>
          <Magnetic>
            <a className="brand" href="#top" data-cursor="hover" aria-label="Bruce Moseti home">
              <span className="brand-mark">BM</span>
              <span className="brand-name">Bruce Moseti</span>
            </a>
          </Magnetic>

          <nav className="desktop-nav" aria-label="Primary">
            {navItems.map((item) => (
              <Magnetic key={item.href} strength={0.35}>
                <a href={item.href} data-cursor="hover">{item.label}</a>
              </Magnetic>
            ))}
            <Magnetic>
              <a className="nav-cta" href={emailUrl} data-cursor="hover" data-cursor-label="Email">
                Contact
              </a>
            </Magnetic>
          </nav>

          <button
            className={`menu-toggle${menuOpen ? ' open' : ''}`}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            data-cursor="hover"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </header>

        <div id="mobile-nav" className={`mobile-nav${menuOpen ? ' open' : ''}`}>
          {navItems.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              style={{ transitionDelay: `${index * 40}ms` }}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a href={emailUrl} onClick={() => setMenuOpen(false)}>Contact</a>
          <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>LinkedIn</a>
        </div>

        <main id="content">
          <section className="hero" id="top" ref={heroRef}>
            <MotionDiv className="hero-copy" style={{ y: heroY, opacity: heroOpacity }}>
              <MotionDiv
                className="profile-card"
                variants={stagger}
                initial="hidden"
                animate={ready ? 'show' : 'hidden'}
              >
                <MotionH1 variants={fadeUp} className="profile-name">
                  Bruce Moseti
                </MotionH1>
                <MotionP variants={fadeUp} className="profile-role">
                  Performance Engineering Intern, Edge AI @NVIDIA | Electrical Engineering @NJIT
                </MotionP>
                <MotionDiv variants={fadeUp} className="profile-links">
                  <a href={emailUrl} aria-label="Email Bruce" data-cursor="hover" data-cursor-label="Email">
                    <Mail size={19} aria-hidden="true" />
                  </a>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    data-cursor="hover"
                    data-cursor-label="Open"
                  >
                    <BrandIcon slug="github" size={19} colored={false} />
                  </a>
                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    data-cursor="hover"
                    data-cursor-label="Open"
                  >
                    <LinkedInIcon size={18} />
                  </a>
                </MotionDiv>
              </MotionDiv>
            </MotionDiv>
          </section>

          <section className="section stack" id="stack">
            <MotionDiv
              className="section-head"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
            >
              <h2>What I work with</h2>
            </MotionDiv>
            <TechStrip />
          </section>

          <section className="section experience" id="experience">
            <MotionDiv
              className="section-head"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
            >
              <p className="eyebrow">Experience</p>
              <h2>Experience</h2>
              <p className="section-note">
                Internships, co-ops, and research roles, most recent first.
              </p>
            </MotionDiv>

            <ol className="timeline">
              {experiences.map((item, index) => (
                <MotionLi
                  className="timeline-item"
                  key={`${item.company}-${item.role}`}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: Math.min(index, 5) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="timeline-marker" aria-hidden="true">
                    <CompanyMark item={item} />
                  </span>
                  <div className="timeline-body">
                    <p className="timeline-company">{item.company}</p>
                    <h3>{item.role}</h3>
                    <p className="timeline-meta">
                      <span>{item.date}</span>
                      {item.kind ? <span>{item.kind}</span> : null}
                    </p>
                    {item.summary ? <p className="timeline-summary">{item.summary}</p> : null}
                    {item.bullets.length > 0 ? (
                      <ul>
                        {item.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </MotionLi>
              ))}
            </ol>
          </section>

          <section className="section work" id="work">
            <MotionDiv
              className="section-head"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
            >
              <p className="eyebrow">Projects</p>
              <h2>A few things I’ve built and explored.</h2>
              <p className="section-note">
                For each project, you can click on Show More for details about the technical process and my thoughts.
              </p>
            </MotionDiv>

            <div className="project-list">
              {(allProjects ? projects : projects.slice(0, PROJECTS_SHOWN)).map((project, index) => (
                <ProjectCard
                  key={project.title}
                  project={project}
                  index={index}
                  hovered={hoveredProject === project.title}
                  onHover={setHoveredProject}
                />
              ))}
            </div>

            {projects.length > PROJECTS_SHOWN ? (
              <div className="view-all">
                <button
                  type="button"
                  className="btn ghost"
                  data-cursor="hover"
                  data-cursor-label={allProjects ? 'Less' : 'More'}
                  onClick={() => setAllProjects((value) => !value)}
                >
                  {allProjects ? 'Show fewer projects' : `View all ${projects.length} projects`}
                </button>
              </div>
            ) : null}
          </section>

          <section className="section publications" id="publications">
            <MotionDiv
              className="section-head"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
            >
              <p className="eyebrow">Publications</p>
              <h2>Research I’ve published.</h2>
              <p className="section-note">
                Peer-reviewed work I co-authored. The full paper is attached to each entry.
              </p>
            </MotionDiv>

            <ol className="publication-list">
              {publications.map((item, index) => (
                <MotionLi
                  className="publication-card"
                  key={item.title}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="publication-meta">
                    <span>{item.year}</span>
                    <span>{item.kind}</span>
                  </p>
                  <h3>{item.title}</h3>
                  <p className="publication-authors">
                    {item.authors.map((author, position) => (
                      <Fragment key={author}>
                        <span className={author === SELF_AUTHOR ? 'is-self' : undefined}>{author}</span>
                        {position < item.authors.length - 1 ? ', ' : ''}
                      </Fragment>
                    ))}
                  </p>
                  <p className="publication-venue">
                    {item.venue}
                    <span>{item.issue}</span>
                  </p>
                  <p className="publication-summary">{item.summary}</p>

                  <dl className="publication-facts">
                    {item.facts.map((fact) => (
                      <div key={fact.term}>
                        <dt>{fact.term}</dt>
                        <dd>{fact.detail}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="publication-actions">
                    {item.links.map((link, position) => (
                      <ProjectLink
                        key={`${link.label}-${link.href}`}
                        link={link}
                        className={`btn small ${position === 0 ? 'primary' : 'ghost'}`}
                      />
                    ))}
                  </div>
                </MotionLi>
              ))}
            </ol>
          </section>

          <section className="section about" id="about">
            <MotionDiv
              className="about-grid"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="about-photo">
                <img src={portraitUrl} alt="Bruce Moseti" />
              </div>
              <div className="about-copy">
                <p className="eyebrow">About</p>
                <h2>Curious about systems — software, hardware, and how they meet.</h2>
                <p>
                  I’m an Electrical Engineering student at NJIT. I like building tools and experiments that make
                  complex systems easier to understand.
                </p>
                <p>
                  Outside class, I’ve worked across internships in performance engineering, test automation, and research.
                </p>
                <div className="skill-bands">
                  <h3>Also working with</h3>
                  <p>{alsoWorkingWith.join(' · ')}</p>
                </div>
              </div>
            </MotionDiv>
          </section>

          <section className="section contact" id="contact">
            <MotionDiv
              className="contact-panel"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow">Contact</p>
              <h2>Let’s talk.</h2>
              <p>Open to roles, research, and interesting projects.</p>
              <div className="contact-actions">
                <a className="btn primary" href={emailUrl} data-cursor="hover" data-cursor-label="Email">
                  brucemosetie@gmail.com
                </a>
                <a
                  className="btn ghost"
                  href={linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="hover"
                  data-cursor-label="Open"
                >
                  LinkedIn
                </a>
                <a
                  className="btn ghost"
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="hover"
                  data-cursor-label="Open"
                >
                  GitHub
                </a>
              </div>
            </MotionDiv>
          </section>
        </main>

        <footer className="footer">
          <span>© {new Date().getFullYear()} Bruce Moseti</span>
          <a
            className="footer-live"
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
            data-cursor-label="Open"
          >
            Source
          </a>
          <span>Crafted with motion, measured with care</span>
        </footer>

        <BruceLLM />
      </div>
    </SmoothScroll>
  )
}
