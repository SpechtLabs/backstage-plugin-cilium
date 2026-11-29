# @spechtlabs/backstage-plugin-cilium-backend

## 0.1.2

### Patch Changes

- 522ea3e: `default-deny` selects pods only: its selector requires the
  `io.kubernetes.pod.namespace` label. Without it, the `NotIn` selector (or the
  empty one when nothing is excluded) also selected Cilium's health endpoints,
  which have no namespace, so the nodes' health probes would be dropped under
  enforcement (seen as AUDIT verdicts in audit mode).

## 0.1.1

### Patch Changes

- f54e72c: The first release published through npm's trusted publishing from this
  repository's Release workflow, with provenance. No code changes.
- Updated dependencies [f54e72c]
  - @spechtlabs/backstage-plugin-cilium-common@0.1.1
