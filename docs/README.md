---
pageLayout: home
externalLinkIcon: false
config:
  - type: doc-hero
    hero:
      name: Cilium for Backstage
      text: Your cluster's network policy, rendered from the software catalog
      tagline: >-
        The catalog already says which Component consumes which API and which
        Resources an app depends on. Backstage turns that into a default deny
        and one CiliumClusterwideNetworkPolicy per workload, each rule
        commented with the catalog fact behind it, and keeps a pull request
        open with the manifests.
      image: /logo.png
      actions:
        - text: Get started →
          link: /getting-started/overview/
          theme: brand
          icon: mdi:rocket-launch
        - text: Write your first policy
          link: /getting-started/first-policy/
          theme: alt
          icon: mdi:file-document-edit-outline
        - text: Read the reference
          link: /reference/cilium-entity/
          theme: alt
          icon: mdi:book-open-page-variant
  - type: features
    title: What the plugins do
    description: Four npm packages for the new backend and frontend systems of Backstage.
    features:
      - title: Flows from relations
        icon: mdi:graph-outline
        details: >-
          consumesApi and dependsOn become allows, in the direction the
          traffic goes. A Gateway reaches the workloads that depend on it,
          not the other way round.
      - title: A default deny you can turn on
        icon: mdi:shield-lock-outline
        details: >-
          One default-deny policy for every pod outside the namespaces you
          leave open, with DNS through Cilium's DNS proxy. Run it in policy
          audit mode first and read the verdicts.
      - title: The outside world, by name
        icon: mdi:earth
        details: >-
          An API or Resource outside the cluster says where it is: a DNS name,
          an address range, or a Cilium entity such as kube-apiserver.
      - title: Every rule says why
        icon: mdi:comment-text-outline
        details: >-
          Each ingress and egress rule carries a comment naming the relation,
          annotation or rule entity it comes from. Change the catalog, not the
          file.
      - title: A pull request, kept up to date
        icon: mdi:source-pull
        details: >-
          Every 10 minutes the manifests go to the repository your GitOps tool
          applies, as one pull request that always holds a single commit, or
          as a direct push.
      - title: A check before you push
        icon: mdi:console
        details: >-
          backstage-cilium-render reads local checkouts of your catalog,
          lists every endpoint, flow and problem, and writes the manifests.
  - type: VPListCompare
    title: Hand-written network policies vs. the catalog
    description: The same cluster, kept two ways.
    left:
      title: A NetworkPolicy per app, by hand
      description: Written once, rarely revisited
      items:
        - title: Policies drift from the code
          description: >-
            A service starts calling a new API and nobody updates the policy,
            until the default deny drops the traffic
        - title: Both ends must agree
          description: >-
            An egress on the client and an ingress on the server, often in
            two repositories owned by two teams
        - title: No record of why
          description: A rule from 2023 allows port 8443 to a CIDR; nobody knows what for
        - title: Default deny stays off
          description: Nobody is sure what would break
    right:
      title: Cilium for Backstage
      description: Rendered from entities, reviewed as a pull request
      items:
        - title: Policies follow the catalog
          description: A new consumesApi is a new allow on both ends
        - title: One fact, two rules
          description: The consumer's egress and the provider's ingress come from the same relation
        - title: Every rule is explained
          description: Its comment names the relation, annotation or rule entity
        - title: Problems are listed
          description: >-
            A relation the policy can't turn into a flow is a warning in the
            console and in the pull request
  - type: custom
  - type: VPReleases
    repo: SpechtLabs/backstage-plugin-cilium
  - type: VPContributors
    repo: SpechtLabs/backstage-plugin-cilium
title: Home
---

## A flow, start to finish

A Component consumes an API. Another Component provides it, and both run on the cluster. Backstage allows the flow on both ends.

::: steps

1. Say where the pods are, and on which port the API is reached

   ```yaml
   apiVersion: backstage.io/v1alpha1
   kind: Component
   metadata:
     name: shop
     annotations:
       backstage.io/kubernetes-namespace: shop
       backstage.io/kubernetes-label-selector: app=shop
   spec:
     type: service
     lifecycle: production
     owner: group:shop
     consumesApis: [orders-api]
     dependsOn: [resource:prod]
   ---
   apiVersion: backstage.io/v1alpha1
   kind: Component
   metadata:
     name: orders
     annotations:
       backstage.io/kubernetes-namespace: orders
       backstage.io/kubernetes-label-selector: app=orders
   spec:
     type: service
     lifecycle: production
     owner: group:orders
     providesApis: [orders-api]
     dependsOn: [resource:prod]
   ---
   apiVersion: backstage.io/v1alpha1
   kind: API
   metadata:
     name: orders-api
     annotations:
       specht-labs.de/cilium-ports: tcp:9000
   spec:
     type: grpc
     lifecycle: production
     owner: group:orders
     definition: 'syntax = "proto3";'
   ```

2. Name the cluster in a policy entity

   ```yaml
   apiVersion: specht-labs.de/v1alpha1
   kind: Cilium
   metadata:
     name: prod
   spec:
     type: policy
     owner: group:platform
     cluster: resource:prod
   ```

3. Backstage renders the allow on the provider's side (and the matching egress on the consumer's)

   ```yaml
   apiVersion: cilium.io/v2
   kind: CiliumClusterwideNetworkPolicy
   metadata:
     name: allow-component-orders
   # ...
   spec:
     endpointSelector:
       matchLabels:
         io.kubernetes.pod.namespace: orders
         app: orders
     enableDefaultDeny:
       ingress: false
       egress: false
     ingress:
       # from component:shop
       #   component:shop consumes api:orders-api
       - fromEndpoints:
           - matchLabels:
               io.kubernetes.pod.namespace: shop
               app: shop
         toPorts:
           - ports:
               - port: "9000"
                 protocol: TCP
   ```

:::

[Your first policy](/getting-started/first-policy/) builds this example in full, and [Flows from relations](/guides/relations/) covers every relation the plugin reads.

::: info Not affiliated with Isovalent or Cisco
This is a community plugin by SpechtLabs. It is not made, endorsed or supported by Isovalent or Cisco. "Cilium" is a trademark of its owners.
:::
