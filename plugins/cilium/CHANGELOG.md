# @spechtlabs/backstage-plugin-cilium

## 0.1.2

### Patch Changes

- 74246bd: The publishing task runs every 10 minutes instead of every hour, and
  `cilium.schedule` (frequency, timeout, initialDelay, as in Backstage's
  scheduler config) changes it. A run whose file is already in the
  repository only reads the catalog and compares.

## 0.1.1

### Patch Changes

- f54e72c: The first release published through npm's trusted publishing from this
  repository's Release workflow, with provenance. No code changes.
- Updated dependencies [f54e72c]
  - @spechtlabs/backstage-plugin-cilium-common@0.1.1
