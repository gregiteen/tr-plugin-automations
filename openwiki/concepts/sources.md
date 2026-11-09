---
type: concept
title: Automation Sources
description: Learn about automation sources, their collection, and coverage in the system.
tags: [automation, sources, collection]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-07T21:36:49.071Z
---

# Automation Sources

Automation sources are the foundational elements that feed data into the automation system. Understanding how these sources are collected and their coverage is crucial for ensuring a robust and reliable automation framework.

## Source Collection

Source collection involves gathering data from various automation sources using a modular adapter system. Each adapter is responsible for interfacing with a specific source, retrieving relevant records, and returning them in a standardized format. The system supports a range of statuses for each source, including:

- `ok`: The source was successfully queried, and all records were retrieved.
- `partial`: The source inventory was too large, and only a subset of records was returned.
- `unsupported`: The source adapter is not available.
- `disabled`: The source is currently disabled.
- `error`: An error occurred while querying the source.
- `unauthorized`: Access to the source was denied.

### Collecting Sources

To collect sources, applications must:

1. Copy the `capability/` directory into their application.
2. Import the `collectSources` function from `./capability/index.mjs`.
3. Provide:
   - Unique source IDs.
   - An adapter map, where each adapter corresponds to a specific source.
   - An ISO check timestamp.
   - An optional positive record limit (default is 10,000).

### Example

```javascript
import { collectSources } from './capability/index.mjs';

const sources = ['source1', 'source2'];
const adapters = {
  source1: async () => { /* retrieve records */ },
  source2: async () => { /* retrieve records */ },
};
const checkedAt = new Date().toISOString();
const limit = 5000;

const result = await collectSources({ sources, adapters, checkedAt, limit });
```

This function returns an object containing:

- `automations`: A flat array of records from all sources.
- `coverage`: An array of coverage objects, each detailing the status and metadata of a source.
- `checked_at`: The ISO timestamp indicating when the sources were checked.

## Source Coverage

Source coverage refers to the completeness and accuracy of the data collected from automation sources. The system ensures that even if one source fails, successful evidence from other sources is retained. This partial coverage is crucial for maintaining operational continuity and providing actionable insights even in the face of partial failures.

### Key Points

- **Independent Coverage**: Each source's coverage is tracked independently, allowing for granular monitoring of data collection.
- **Granular Statuses**: The system supports detailed statuses, enabling precise reporting and troubleshooting.
- **Error Handling**: The system gracefully handles errors, ensuring that one failed source does not compromise the collection process.

## Conclusion

Automation sources and their collection are vital to the functioning of any automation system. By understanding how sources are collected and their coverage tracked, developers can build more resilient and insightful applications.