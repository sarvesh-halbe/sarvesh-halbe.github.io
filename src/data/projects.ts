/**
 * ALL PROJECT CONTENT LIVES HERE.
 *
 * Edit an entry, save, and the homepage, the /projects/ list and the
 * project's own page (/projects/<slug>/) all update.
 *
 * status:
 *   'placeholder'  – text still to be written by you (shows a "Placeholder" tag)
 *   'planned'      – not started yet (shows "Planned")
 *   'in-progress'  – being built (shows "In progress")
 *   'shipped'      – done (no tag)
 *
 * section:
 *   'selected' – shown as a card under "Selected work" on the homepage
 *   'building' – shown in the "Building now" list on the homepage
 *
 * Screenshots: put the image in public/projects/ and set
 *   image: { src: '/projects/my-shot.png', alt: 'What the image shows' }
 *
 * Metrics: only add numbers you measured yourself. Empty = nothing shown.
 *   metrics: [{ label: 'p99 latency', value: '120 ms', note: 'A100, batch 32' }]
 */

export type ProjectStatus = 'placeholder' | 'planned' | 'in-progress' | 'shipped';

export interface ProjectLink {
  label: string; // e.g. 'Code', 'Write-up', 'Demo', 'Paper'
  url: string;
}

export interface Metric {
  label: string;
  value: string;
  note?: string;
}

export interface Project {
  slug: string; // used in the URL: /projects/<slug>/
  title: string;
  summary: string; // one sentence, shown on cards
  status: ProjectStatus;
  section: 'selected' | 'building';
  tags: string[];
  period?: string; // e.g. 'Fall 2026'
  role?: string; // e.g. 'Solo project', 'Research assistant'
  problem?: string;
  approach?: string;
  deliverables?: string[]; // for planned work: what the project will produce
  evaluation?: string[]; // how it was checked, including what has not been measured yet
  metrics: Metric[];
  links: ProjectLink[];
  image?: { src: string; alt: string };
}

// Placeholder entries for now. Your real entries are in projects.drafts.ts.
export const projects: Project[] = [
  {
    slug: 'kv-lease',
    title: 'kv-lease: when should an LLM server hold a paused agent\'s cache?',
    summary: 'AI agents pause to use tools, and the server often throws away their cached work while they wait. I measured when holding it pays off.',
    status: 'shipped',
    section: 'selected',
    tags: ['vLLM', 'Python', 'KV caching', 'GPU scheduling', 'Benchmarking'],
    role: 'Solo project',
    problem: 'AI agents pause to use tools, and the server often throws away their cached work while they wait. When they come back, the whole conversation history has to be recomputed, and throughput falls as more agents share the GPU.',
    approach: 'I modified vLLM\'s scheduler to hold that cache for a limited time and serve the returning agent first, and measured when it helps. At 12 agents on one 12 GB GPU, it cut job time by 26.7%. vLLM\'s built-in CPU offload cut it by 46.0% on its own, because reloading from CPU memory was 8 to 27 times faster than recomputing. With offload on, holding the cache mostly made things slower.',
    metrics: [
      { label: 'Job time, cache hold + reorder', value: '−26.7%', note: '12 agents, 8B model, 12 GB GPU' },
      { label: 'Job time, CPU offload alone', value: '−46.0%', note: '20 GiB, 12 agents' },
      { label: 'CPU reload vs recompute', value: '8–27× faster', note: '1k to 15k tokens of history' },
    ],
    links: [
      { label: 'Code', url: 'https://github.com/sarvesh-halbe/kv-lease' },
      { label: 'Write-up', url: 'https://github.com/sarvesh-halbe/kv-lease/blob/main/docs/results.md' },
    ],
    image: { src: '/projects/kv-lease-agents.png', alt: 'Throughput vs number of agents: stock vLLM falls from 0.42 to 0.33 jobs/s past 6 agents, cache holding with reorder stays near 0.45, and CPU offload reaches about 0.6.' },
  },
  {
    slug: 'uccl-compress-only-mr',
    title: 'Compression-only memory registration in UCCL',
    summary: 'Skipped RDMA memory registration for GPU buffers that are only sent compressed, in an open-source GPU communication library. Merged upstream.',
    status: 'shipped',
    section: 'selected',
    tags: ['GPU communication', 'RDMA', 'C++', 'Open source'],
    role: 'Open-source contributor, UCCL',
    period: 'Sep–Oct 2026',
    problem:
      'UCCL registers a GPU buffer with the NIC as an RDMA memory region before sending it, and registration goes through the NIC driver. When a write is compressed, what goes over the wire is a compressed copy in UCCL\'s own buffers, yet the user buffer was still registered: a memory region the NIC never used, paid for on every registration.',
    approach:
      'I added reg_compress_only(), which prepares the compression context without creating a memory region, and left the existing reg() path untouched. Because the handle has no memory region, a transfer that cannot be compressed is rejected instead of silently falling back to an RDMA send. The check covers write, write_async and writev; the handle cannot be a read destination and must be written with exactly the registered address and length.',
    deliverables: [
      'New engine API and Python binding, merged as uccl-project/uccl#1058 (+428 / −16 across 10 files)',
      'Regression test for the compressed transfer and the rejection path',
      'Design notes with diagrams of both call paths, handle contents and memory-region lifetime',
      'A benchmark comparing reg() and reg_compress_only() in cold, fresh-address and warm-cache scenarios, with a mode that checks no memory region is created',
    ],
    evaluation: [
      'On an NVIDIA GH200, a 1 MiB bfloat16 compression-only transfer completes, and a request below the compression threshold is rejected.',
      'With temporary instrumentation, the user buffer never reaches memory registration, and the existing compression test still passes.',
      'Not measured yet: how much time and pinned memory this saves. The benchmark is ready; numbers will be added after it runs on GPU hardware.',
    ],
    metrics: [],
    links: [
      { label: 'Code and benchmark', url: 'https://github.com/sarvesh-halbe/uccl-compress-only-mr' },
      { label: 'Merged PR', url: 'https://github.com/uccl-project/uccl/pull/1058' },
      { label: 'Design notes', url: 'https://github.com/sarvesh-halbe/uccl-compress-only-mr/blob/main/docs/design.md' },
    ],
    image: { src: '/projects/uccl-call-paths.svg', alt: 'Where reg() and reg_compress_only() split: both create a compression context; only reg() then looks up the MR cache for each NIC context and, on a miss, registers the buffer with the NIC driver. reg_compress_only() skips the NIC and driver and its handle holds only the compression context.' },
  },
  {
    slug: 'project-three',
    title: 'Project Three',
    summary: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
    status: 'placeholder',
    section: 'selected',
    tags: ['Lorem', 'Ipsum'],
    role: 'Lorem ipsum',
    period: 'Lorem ipsum',
    problem: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    approach: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.',
    metrics: [],
    links: [],
  },
  {
    slug: 'project-four',
    title: 'Project Four',
    summary: 'Duis aute irure dolor in reprehenderit in voluptate velit esse.',
    status: 'placeholder',
    section: 'selected',
    tags: ['Lorem', 'Ipsum'],
    role: 'Lorem ipsum',
    period: 'Lorem ipsum',
    problem: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    approach: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.',
    metrics: [],
    links: [],
  },
];

export const statusLabel: Record<ProjectStatus, string | null> = {
  placeholder: 'Placeholder',
  planned: 'Planned',
  'in-progress': 'In progress',
  shipped: null,
};
