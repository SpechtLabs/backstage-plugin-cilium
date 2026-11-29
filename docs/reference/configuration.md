---
title: Configuration
icon: mdi:file-cog-outline
createTime: 2026/11/29 12:00:00
permalink: /reference/configuration/
---

The backend plugin has two configuration keys of its own and reads two of Backstage's. The frontend plugin has none.

## `cilium.allowedRepos`

```yaml
cilium:
  allowedRepos:
    - acme/k8s-deployment
```

| | |
| --- | --- |
| Type | list of strings, `owner/name` |
| Default | unset: no repository |
| Read | at startup |

The GitHub repositories Backstage may write manifests to. A policy entity's `spec.publish.repo` says where its manifests go; a repository missing from this list isn't written to, and the console shows _Not published: acme/k8s-deployment is not in Backstage's cilium.allowedRepos_. The comparison ignores case.

The key is declared in the backend package's `config.d.ts`, so `backstage-cli config:check` knows it.

## `cilium.schedule`

```yaml
cilium:
  schedule:
    frequency: { minutes: 10 }
    timeout: { minutes: 5 }
    initialDelay: { minutes: 3 }
```

| | |
| --- | --- |
| Type | Backstage scheduler definition: `frequency`, `timeout`, optional `initialDelay` and `scope` |
| Default | every 10 minutes, a 5-minute timeout, 3 minutes after startup |
| Read | at startup |

When the publishing task, `cilium-publish`, runs. Durations take the scheduler's forms (`{ minutes: 10 }`, an ISO duration such as `PT10M`, or a cron expression for `frequency`). Keep `timeout` shorter than the interval. A run that finds the file already in the repository reads the catalog and compares, nothing more, so a short interval is cheap.

## Keys from Backstage

| Key | Used for |
| --- | --- |
| `app.baseUrl` | Entity links in the pull request description. Without it, the description names entities without linking them. |
| `integrations.github` | The credentials for publishing. The backend asks the GitHub integration for credentials for `https://github.com/<owner>/<name>`, so an entry for `host: github.com` with a GitHub App or a token is needed. See [Publish to GitHub](/guides/publish/) for the permissions. |

## The catalog

The plugin doesn't add catalog configuration, but it relies on two things you set there:

- a location that allows `kind: Cilium` (see [Restrict where policies come from](/guides/restrict-locations/));
- the Components, APIs and Resources it reads, from whatever sources you use, the cluster's Resource included.

## Fixed values

These aren't configurable:

| | Value |
| --- | --- |
| Publishing task ID | `cilium-publish` |
| How long the backend reuses a catalog read for the console | 1 minute |
| How long the frontend reuses `/overview` | 1 minute |
| GitHub API | `https://api.github.com` |
| Default pull request branch | `backstage/cilium-<policy name>` |
| Label on every rendered policy | `app.kubernetes.io/managed-by: backstage` |
