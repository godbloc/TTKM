# World Event Engine — preliminary research

User direction: World Event is the central mechanism for world runtime, not an isolated addon. Node Editor is where designers author runtime flows; Node Viewer observes the actual running world. The existing SDK graph editor compiles and executes pure, acyclic calculation graphs; it has no persistent world clock/causal queue. Extension SDK evaluates deterministic functions and addon proposals without state writes. An event host is required to coordinate both.

## Alternatives and decision
- Allow each system to mutate world directly: incompatible with causal trace, ordering, reproducibility and rollback.
- Run every system in every frame: wasteful for event-centred logic, ties simulation to render rate.
- Discrete logical tick + event transactions: selected technical pilot; scheduling is independent of render frames, event handlers have explicit graph, deterministic ordering, staged writes and proposals. Node Viewer reads the event ledger and pinned graph, not a separate simulation.

## Implications
One active deployed World Graph revision per world ID. The authoring graph and runtime snapshot are distinct. Pure native SDK graphs are reusable by embedding a snapshot in a World Graph node. Plugin and Addon contracts are pinned with native and World catalogs. Long-term world data should be entity/domain records, not one giant scalar state file. Pilot scalar data and bounded JSON persistence are deliberately small; investigate entity storage, indexing, partitioning, durable event journal/checkpointing, concurrent agents, world migrations, and domain integrity before scaling.

No approved nghiệp lực, Vọng–Chân or economic formula is defined by this pilot. Market and combat routes only demonstrate the lifecycle. Approval and stabilization still pending.
