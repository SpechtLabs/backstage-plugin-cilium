---
'@spechtlabs/backstage-plugin-cilium-backend': patch
---

`default-deny` selects pods only: its selector requires the
`io.kubernetes.pod.namespace` label. Without it, the `NotIn` selector (or the
empty one when nothing is excluded) also selected Cilium's health endpoints,
which have no namespace, so the nodes' health probes would be dropped under
enforcement (seen as AUDIT verdicts in audit mode).
