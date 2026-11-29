# @spechtlabs/backstage-plugin-cilium-backend

The backend of [Cilium for Backstage](https://github.com/SpechtLabs/backstage-plugin-cilium):
renders each cluster's network policy from the catalog's `kind: Cilium`
entities, the relations of its Components, APIs and Resources, and their
`specht-labs.de/cilium-*` annotations, as `CiliumClusterwideNetworkPolicy`
manifests (a default deny, and one allow per endpoint); serves them under
`/api/cilium`; and publishes them to GitHub as a pull request or a push.

```sh
yarn --cwd packages/backend add @spechtlabs/backstage-plugin-cilium-backend
```

```ts
backend.add(import('@spechtlabs/backstage-plugin-cilium-backend'));
```

```yaml
cilium:
  # The repositories a policy's spec.publish may name.
  allowedRepos: [acme/k8s-deployment]
```

It also ships `backstage-cilium-render`, which renders a policy from local
catalog checkouts, lists its endpoints, flows and problems, and writes the
manifests:

```sh
npx -p @spechtlabs/backstage-plugin-cilium-backend backstage-cilium-render \
  --flows --out policies.yaml path/to/catalog-repo...
```

See the [documentation](https://backstage-cilium.specht-labs.de).
Not made or endorsed by Isovalent or Cisco.
