# Cilium for Backstage

Render a Kubernetes cluster's [Cilium](https://cilium.io) network policies
from the Backstage software catalog. The catalog already knows which
Component consumes which API, which Resources an app depends on and where its
pods run. From that, Backstage writes a default deny for every pod on the
cluster and one allow per flow the catalog says exists, each rule commented
with the catalog fact behind it. It shows the result, and keeps a pull
request open with the manifests in the repository your GitOps tool applies
them from.

**Documentation: [backstage-cilium.specht-labs.de](https://backstage-cilium.specht-labs.de)**:
getting started, guides for each kind of flow, and a reference for every
field, annotation, endpoint and flag.

> This is a community plugin by SpechtLabs. It is not made, endorsed or
> supported by Isovalent or Cisco. "Cilium" is a trademark of its owners.

## What you get

- **A policy console** at `/cilium`, and as a _Network policy_ tab on each
  policy entity:
  - a map of who reaches whom, grouped by namespace, coloured by the catalog
    fact that allows each flow;
  - the endpoints (each Component or Resource with pods on the cluster, and
    the pods its policy selects), the flows, the rule entities;
  - problems: relations and annotations the policy can't turn into flows;
  - the rendered manifests, with each endpoint's lines highlighted.
- **Cards on entity pages**: a Component, Resource or API shows what reaches
  it and what it reaches; a rule entity shows the flows it adds.
- **Publishing**: the manifests go to a GitHub repository as a pull request
  kept up to date, or as a direct push.
- **A local check**: `backstage-cilium-render` renders a policy from local
  checkouts, so a change can be checked before it is pushed.

## Packages

| Package                                                                                               | What                                                                                                         |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`@spechtlabs/backstage-plugin-cilium`](plugins/cilium)                                               | Frontend plugin (new frontend system): the page, the Network policy tab, the entity cards                    |
| [`@spechtlabs/backstage-plugin-cilium-backend`](plugins/cilium-backend)                               | Backend plugin: renders the policies, serves `/api/cilium`, publishes; the `backstage-cilium-render` command |
| [`@spechtlabs/backstage-plugin-catalog-backend-module-cilium`](plugins/catalog-backend-module-cilium) | Catalog module: `kind: Cilium`, its validation and relations                                                 |
| [`@spechtlabs/backstage-plugin-cilium-common`](plugins/cilium-common)                                 | Shared: the entity model, the annotations, the port, selector and peer syntax, the API types                 |

## Install

Backend (new backend system):

```sh
yarn --cwd packages/backend add \
  @spechtlabs/backstage-plugin-cilium-backend \
  @spechtlabs/backstage-plugin-catalog-backend-module-cilium
```

```ts
// packages/backend/src/index.ts
backend.add(import('@spechtlabs/backstage-plugin-cilium-backend'));
backend.add(
  import('@spechtlabs/backstage-plugin-catalog-backend-module-cilium'),
);
```

Frontend (new frontend system):

```sh
yarn --cwd packages/app add @spechtlabs/backstage-plugin-cilium
```

With feature discovery (`app.packages: all`) there is nothing else to do.
Otherwise add it to `createApp({ features: [...] })`:

```ts
import ciliumPlugin from '@spechtlabs/backstage-plugin-cilium';
```

### Where the entities may come from

A network policy decides what reaches what, so allow `kind: Cilium` from one
location only. Catalog rules match an entity's _origin_ location, so register
the directory that holds the policy as a location of its own, with a rule for
just that location:

```yaml
catalog:
  locations:
    - type: url
      target: https://github.com/acme/k8s-deployment/blob/main/cilium/policy/*.yaml
      rules:
        - allow: [Cilium]
```

## How the catalog becomes a policy

One `kind: Cilium` entity of `spec.type: policy` names the cluster's
Resource:

```yaml
apiVersion: specht-labs.de/v1alpha1
kind: Cilium
metadata:
  name: prod
spec:
  type: policy
  owner: group:platform
  cluster: resource:prod # the kubernetes-cluster Resource
  defaultDeny:
    exclude: [kube-system] # namespaces left open
  publish:
    repo: acme/k8s-deployment
    path: cilium/rendered/prod.yaml
```

Every Component or Resource that `dependsOn` that Resource and says where its
pods are (`backstage.io/kubernetes-namespace`, and
`backstage.io/kubernetes-label-selector` or
`specht-labs.de/cilium-selector`) is an **endpoint**. Its relations become
flows:

| Relation                                   | Flow                                                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Component `consumesApi` API                | to the API's providers' pods on the cluster; else to the API's `cilium-dst` (or its provider's); else to the Tailscale egress proxies |
| endpoint `dependsOn` Resource              | to the Resource's pods, or to its `cilium-dst` outside the cluster                                                                    |
| endpoint `dependsOn` Gateway               | the other way: a Resource of `spec.type: gateway` reaches the endpoints that depend on it                                             |
| endpoint `dependsOn` external Component    | to its `cilium-dst`                                                                                                                   |
| Component `dependsOn` Component on cluster | none: `consumesApi` says who talks to whom                                                                                            |

Annotations say what the relations can't: the ports a pod listens on
(`specht-labs.de/cilium-ports`), where something outside the cluster is
(`specht-labs.de/cilium-dst`: `fqdn:`, `cidr:`, `entity:`), and who else
reaches an endpoint (`specht-labs.de/cilium-allow`). What isn't one entity
using another (a probe, an operator managing its instances) is a
`kind: Cilium` entity of `spec.type: rule`.

Backstage renders one `CiliumClusterwideNetworkPolicy` named `default-deny`
that turns on default deny for every pod outside the excluded namespaces,
allowing only DNS to kube-dns, and one `allow-<kind>-<name>` policy per
endpoint, with an ingress rule for each peer that reaches it and an egress
rule for each peer it reaches. The allow policies set
`enableDefaultDeny: false`: they only allow, and `default-deny` alone decides
what is enforced.

The [documentation](https://backstage-cilium.specht-labs.de) covers each
relation, annotation and field, with rendered examples, and how to turn the
default deny on safely with Cilium's policy audit mode.

## Publishing

A policy's `spec.publish` says where its manifests go. Backstage writes only
to repositories its config lists, with the GitHub integration's credentials
(a GitHub App needs contents and pull requests write access), every hour
(task `cilium-publish`):

```yaml
cilium:
  allowedRepos:
    - acme/k8s-deployment
```

Applying the manifests to the cluster stays with the repository: Argo CD,
Flux, or whatever applies it.

## Checking a change locally

```sh
npx -p @spechtlabs/backstage-plugin-cilium-backend backstage-cilium-render \
  --flows --out policies.yaml path/to/catalog-repo another/catalog-repo
```

It reads every catalog YAML in the given checkouts (tracked and untracked
files), rebuilds the relations the catalog would add, and prints the
endpoints, their flows (`--flows`) and the policy's problems. Exit status 1
means errors. `--policy <name>` picks a policy, `--out` writes the
manifests, `--json` what `/api/cilium/overview` serves.

## API

|                                                  |                                                                                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `GET /api/cilium/overview`                       | every policy: endpoints, flows and why, rules, problems, the rendered manifests, publishing status |
| `GET /api/cilium/policies/:namespace/:name/file` | one policy's manifests                                                                             |

## Development

Tools are pinned in `mise.toml` (Node, Yarn, markdownlint-cli2).

```sh
yarn install
yarn tsc && yarn lint:all && yarn test && yarn build
yarn cilium:render --flows path/to/catalog-repo   # the CLI, from source
```

The documentation website lives in `docs/`, a VuePress project of its own
(npm, outside the Yarn workspaces):

```sh
cd docs && npm ci && npm run dev   # http://localhost:8080
markdownlint-cli2                  # from the repository root
```

The examples in the documentation are rendered from the small catalogs in
`docs/examples/` with `yarn cilium:render`.

Every change to a package comes with a changeset (`yarn changeset`).
Merging to `main` keeps a release pull request open; merging that publishes
to npm.

The Release workflow publishes through npm's trusted publishing, which npm
only lets you set up for a package that already exists. Before the very first
release, an owner of the `@spechtlabs` npm scope runs `npm login` and then
`node scripts/bootstrap-npm.mjs` once: it publishes an empty `0.0.0-stage`
placeholder of each package that isn't on npm yet and makes this repository's
`release.yaml` its trusted publisher. Re-run the Release workflow afterwards.

## License

[Apache-2.0](LICENSE)
