---
'@spechtlabs/backstage-plugin-cilium-backend': minor
'@spechtlabs/backstage-plugin-cilium': patch
---

The publishing task runs every 10 minutes instead of every hour, and
`cilium.schedule` (frequency, timeout, initialDelay, as in Backstage's
scheduler config) changes it. A run whose file is already in the
repository only reads the catalog and compares.
