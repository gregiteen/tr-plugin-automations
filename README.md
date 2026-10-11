# User Automations

Install this plugin on the Total Recall host, then open **Plugins → User Automations → Preview** to view scheduled tasks declared by installed plugins across mesh nodes. The list shows each node even when offline or unreachable. It does not list operating system maintenance cron jobs.

Run `total-recall user-automations list` for the same read-only inventory in the CLI.

Peer schedules appear after that peer serves the generic authenticated installed-plugin metadata endpoint. Older or unreachable peers remain marked unavailable.

## Use it two ways

This plugin is a reusable brick, so a new project does not start from zero.

**Add it to a project (for apps you build and ship).** From the project directory:

```sh
total-recall plugin vendor https://github.com/gregiteen/tr-plugin-user-automations.git 
```

This copies the plugin's source, skills, tests and docs into `bricks/user-automations` and records it in `tr-bricks.json`. Your project then owns that code: edit it, test it in your own gates, and ship it with no runtime dependency on this plugin or on Total Recall. Combine as many bricks as the project needs. List them with `total-recall plugin bricks`.

**Use it directly with Total Recall (for your own machines and workflow).** Install it with `total-recall plugin install https://github.com/gregiteen/tr-plugin-user-automations.git` and run `total-recall user-automations`. Manage its credentials with `total-recall auth secret` and its skills with `total-recall skill`.
