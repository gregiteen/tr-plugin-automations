# December 4 Mesh Home activity acceptance

The Mac mini's linked Automations inventory previously used synchronous Mesh getters before presence loaded. Cloud and MacBook appeared offline. The same Mini appeared as the OS hostname, canonical mesh host, and older recorded alias. Authenticated direct Mesh reads showed three distinct live host IDs. Chromebook and iPhone were offline. The Mini roster now emits the canonical address 100.64.0.2 once and retains both old labels as aliases.

The authenticated consumer used GET /api/vibebrain-remote/status?view=activity with the selected node. The cold request requested a fresh source observation. The warm request used the same observation timestamp. Each request returned HTTP 200.

| Host | Cold | Warm | Observed activity |
| --- | ---: | ---: | --- |
| Mini | 4.958 s | 1.443 s | 164 job rows, 9 active, 30 schedules, 0 duplicate job IDs |
| Cloud | 4.795 s | 1.721 s | 8 managed lifecycle rows and 1 legacy process row, 0 duplicate job IDs |
| MacBook | 5.226 s | 1.445 s | 6 managed lifecycle rows and 1 legacy process row, 0 duplicate job IDs |
| Chromebook | 2.241 s | 1.423 s | Offline, no job or daemon observations |

Cloud and MacBook still serve the previous compact schedule contract. The compact read marks that source unsupported and uses their actual lifecycle and daemon reads through authenticated Mesh execution. Both report partial agent-platform coverage. Direct Cloud reads found its daemon running and zero local pending task records. Direct MacBook reads found its daemon not started and 9,326 local pending task records. The compact Mini projection can now include separate Core and global Lesson Review holds. It does not emit queue-depth warnings for managed retry parents.

At 07:43:03 UTC the installed Core-scoped Mini queue inventory counted 335 pending durable records, 136 global and 199 project. A global-only read returned 136 pending records. The earlier reported 329 cannot be attributed exactly without the original timestamped row list. Every count here comes from the existing queue adapter. The compact activity command leaves that history available in the full inventory.

Three retry workers initially reported starting and then reached terminal receipts. The exact jobs ended at 07:20:01.957, 07:20:16.756 and 07:23:35.291 UTC. None appeared as starting during Automations verification. The IDs were mx8ngqkn-9f4b6f26, mx8nguhd-299131b1 and mx8nh2bp-7fc92f25. The Mini owner snapshot kept current retries and the independent process history.

The Mini web server was reloaded only after its linked router source guard returned 503. The daemon stayed at PID 926 on Core 3.52.20. The scoped acceptance credentials were revoked. No scheduled jobs, live queue records, or project holds were altered.

## Split Cloud schedules read

The source-scoped VibeBrain consumer used the authenticated plugin bridge with status --schedules --node 100.64.0.1. It returned HTTP 200 with 27 schedule rows and ok coverage in 12.116 seconds. The direct Automations plugin bridge used list --source plugin-tasks --node 100.64.0.1 and returned the same 27 rows with ok coverage in 11.708 seconds. Sample matching IDs include plugin-tasks:f5c9cd7f51119d044d60, plugin-tasks:de50b36ba951da410334 and plugin-tasks:0950befecd69accd07f5. The compact jobs response does not wait for this older peer's separate replay.
