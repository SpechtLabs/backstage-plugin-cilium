---
title: From catalog to policy
icon: mdi:transit-connection-variant
createTime: 2026/11/29 12:00:00
permalink: /understanding/catalog-to-policy/
---

This page follows a policy from the YAML in your repositories to the manifests in a pull request: who checks what, when, and why the work is split the way it is.

```mermaid
flowchart LR
  yaml["kind: Cilium YAML,<br>Components, APIs,<br>Resources"]
  catalog["Catalog<br>(catalog module:<br>validate, relate)"]
  backend["Cilium backend<br>(endpoints, flows,<br>render, check)"]
  console["Console and<br>entity cards"]
  gh["GitHub<br>pull request or push"]
  cluster["Cluster<br>(Argo CD, Flux,<br>or your own apply)"]
  yaml --> catalog --> backend
  backend -- "/api/cilium" --> console
  backend -- "every 10 minutes" --> gh --> cluster
```

## In the catalog: shapes and relations

The catalog module registers `kind: Cilium` with the catalog. When the catalog processes a Cilium entity, the module checks its shape: that `spec.type` is `policy` or `rule`, that required fields are there, that namespaces and label selectors parse, that a rule's peers and ports parse and that a DNS name isn't a source. A malformed entity fails processing with a message that names each problem, and the catalog doesn't take that version of it.

It doesn't check what the entity refers to. Whether the cluster's Resource exists, or a rule's `component:x` has pods on the cluster, depends on other entities that may not be processed yet, or live in another repository. Those checks wait until the whole catalog is in view.

The module also emits relations: from each Cilium entity to its owner and system, from a policy to its cluster, from a rule to its policy and to the catalog entities it names, each with its reverse. That's what puts a policy on its cluster's page and a rule on the pages of what it allows. [Relations](/reference/relations/) lists them.

The annotations on Components, APIs and Resources aren't checked by the catalog at all; they're ordinary annotations to it. The backend reads them.

## In the backend: one pass over the catalog

The backend plugin asks the catalog for every Cilium entity, Component, API and Resource. It fetches only the fields it reads: kind, name, namespace, title, description, annotations, spec and relations. It does this with its own service credentials, at most once a minute for the console, and fresh for each publishing run.

Then, for each policy in order of name:

1. **Find the cluster.** The Resource `spec.cluster` names. Without it the policy has an error and nothing else renders.
2. **Collect the endpoints.** Every Component and Resource with a `dependsOn` relation to the cluster and a namespace or selector. Their annotations are parsed here: namespaces, selectors, ports, metrics ports. An endpoint whose namespace or selector doesn't parse is dropped, with an error.
3. **Make the flows.** With `catalogRules` on: `consumesApi`, `dependsOn`, `cilium-allow` on endpoints and on APIs they provide, and the metrics scraper. Then each endpoint's own pods (with `allowWithin` on), and the rule entities whose `spec.target` is this policy. Each flow records why it exists and where its ports come from.
4. **Check ports.** Every endpoint reached without ports by a flow from the relations gets a warning.
5. **Render.** The `default-deny` policy, then one `allow-<kind>-<name>` policy per endpoint with flows, sorted by name, then one `allow-tailnet-egress-<namespace>` policy per namespace whose endpoints reach the tailnet. Flows to the same peer in the same direction become one rule, their ports merged and every reason in the comment.

A rule entity whose `spec.target` isn't a policy belongs to none; it's reported on its own, as an orphan.

## Both ends of every flow

Cilium checks a connection twice: as egress where it leaves, and as ingress where it arrives. Under the default deny, both must be allowed. So every flow between two endpoints renders twice, from one catalog fact: the shop's `consumesApis: [orders-api]` becomes an egress rule in `allow-component-shop` and an ingress rule in `allow-component-orders`. A flow to or from something outside the cluster renders once, on the endpoint's side.

That's also why the plugin renders clusterwide policies: a flow between two namespaces needs a rule in each, and one policy per endpoint, named after the catalog entity, keeps each rule next to the pods it applies to.

## One default deny, many allows

Only `default-deny` turns default deny on (`enableDefaultDeny: {ingress: true, egress: true}`). Every other policy sets both to `false`: it adds allows, and never changes whether a pod is in default deny. Three things follow:

- Whether a pod is enforced depends on one selector, `default-deny`'s, which is every pod outside `spec.defaultDeny.exclude`.
- An endpoint in an excluded namespace still gets its allows rendered. They change nothing while the namespace is open, and they're ready when it isn't. [Excluded namespaces](/understanding/excluded-namespaces/) has more.
- Deleting `default-deny` opens the cluster without touching anything else, which is the emergency exit in [Turn on the default deny](/getting-started/default-deny/#if-something-breaks).

## Problems don't block the console, errors block publishing

The console renders a policy whatever its problems. A relation the plugin can't use gives no flow and a warning; a malformed annotation is ignored with an error. You see the policy as it would be, and the list of what's missing.

Publishing is stricter: a policy with an error isn't published. An error means the catalog says something the plugin couldn't read, so the manifests may not be what anyone meant, and under a default deny that's a dropped connection. Warnings and notes don't stop it. The pull request lists them.

## Publishing

The publishing task runs every 10 minutes (`cilium.schedule` changes that). For each policy with `spec.publish` whose repository `cilium.allowedRepos` lists, and without errors, it compares the rendered manifests with the file in the repository and, if they differ, updates the pull request or pushes. [Publish to GitHub](/guides/publish/) covers both flows.

The plugin never talks to the cluster. What Cilium enforces is whatever your GitOps tool last applied from the repository.
