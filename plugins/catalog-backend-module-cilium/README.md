# @spechtlabs/backstage-plugin-catalog-backend-module-cilium

Catalog module of [Cilium for Backstage](https://github.com/SpechtLabs/backstage-plugin-cilium):
adds `kind: Cilium` (apiVersion `specht-labs.de/v1alpha1`) to the catalog,
validates it, and relates each entity to its owner, system and policy, a
policy to its cluster, and a rule to the catalog entities it names.

```sh
yarn --cwd packages/backend add @spechtlabs/backstage-plugin-catalog-backend-module-cilium
```

```ts
backend.add(
  import('@spechtlabs/backstage-plugin-catalog-backend-module-cilium'),
);
```

Allow the kind from the one location your policy lives in (catalog rules
match an entity's origin location):

```yaml
catalog:
  locations:
    - type: url
      target: https://github.com/acme/k8s-deployment/blob/main/cilium/policy/*.yaml
      rules:
        - allow: [Cilium]
```

Documentation: [backstage-cilium.specht-labs.de](https://backstage-cilium.specht-labs.de).
Not made or endorsed by Isovalent or Cisco.
