---
type: guide
title: Quickstart
description: A guide to understanding and navigating the OpenWiki hierarchy, with task-routing for common actions.
tags: [wiki, guide, navigation]
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
generated: { by: "openwiki/0.7.3", at: "2026-11-07T21:36:49.071Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-12T21:01:57.241Z
---

# Quickstart

Welcome to OpenWiki! This guide will help you understand the structure of OpenWiki and navigate through its hierarchy effectively. Below are some common tasks and how to approach them.

## Navigating the Wiki

OpenWiki is organized into several domains, each serving a specific purpose. Here's a quick overview:

- **Automations**: Inspect automation sources, triggers, observed outcomes, and source coverage across the Total Recall mesh.
- **Installation and Ownership**: Learn how to install and manage OpenWiki plugins.
- **Development**: Information on developing and testing within the OpenWiki ecosystem.

## Common Tasks

### Listing Automation Sources

To list all automation sources, use the following command:

```bash
total-recall automations list --json
```

### Checking Automation Status

To check the status of a specific node:

```bash
total-recall automations status --node <node>
```

### Cancelling a Task

To cancel a pending local task:

```bash
total-recall automations cancel <local-task-id>
```

## Installation

To install Automations from this checkout:

```bash
total-recall plugin install <path-to-this-checkout>
```

For applications you ship, use the vendor command:

```bash
total-recall plugin vendor <path-to-this-checkout>
```

## Development

Run tests for owner root/UI specs:

```bash
npm test
```

For more detailed information, refer to the respective sections in the wiki.
