# User Automations

Install this plugin on the Total Recall host, then open **Plugins → User Automations → Preview** to view scheduled tasks declared by installed plugins across mesh nodes. The list shows each node even when offline or unreachable. It does not list operating system maintenance cron jobs.

Run `total-recall user-automations list` for the same read-only inventory in the CLI.

Peer schedules appear after that peer serves the generic authenticated installed-plugin metadata endpoint. Older or unreachable peers remain marked unavailable.
