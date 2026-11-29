# @spechtlabs/backstage-plugin-cilium

The frontend of [Cilium for Backstage](https://github.com/SpechtLabs/backstage-plugin-cilium)
(new frontend system): a network policy console at `/cilium` (a map of the
flows, the endpoints, flows, rule entities, problems and the rendered
manifests), a _Network policy_ tab on policy entities, and cards on
Component, Resource, API and rule entity pages.

```sh
yarn --cwd packages/app add @spechtlabs/backstage-plugin-cilium
```

With feature discovery there is nothing else to do; otherwise add the default
export to `createApp({ features })`. It needs the backend plugin,
`@spechtlabs/backstage-plugin-cilium-backend`. See the
[documentation](https://backstage-cilium.specht-labs.de) for modelling a
cluster in the catalog.

Not made or endorsed by Isovalent or Cisco.
