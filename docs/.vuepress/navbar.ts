import { defineNavbarConfig } from "vuepress-theme-plume";

export const navbar = defineNavbarConfig([
  { text: "Home", link: "/", icon: "mdi:home" },

  {
    text: "Getting Started",
    icon: "mdi:rocket-launch",
    items: [
      { text: "What it is", link: "/getting-started/overview", icon: "mdi:eye" },
      { text: "Install the plugins", link: "/getting-started/install", icon: "mdi:package-variant-closed" },
      { text: "Your first policy", link: "/getting-started/first-policy", icon: "mdi:file-document-edit-outline" },
      { text: "Turn on the default deny", link: "/getting-started/default-deny", icon: "mdi:shield-lock-outline" },
    ],
  },

  {
    text: "Guides",
    icon: "mdi:compass",
    items: [
      {
        text: "Modelling a cluster",
        items: [
          { text: "Endpoints and selectors", link: "/guides/endpoints", icon: "mdi:cube-outline" },
          { text: "Flows from relations", link: "/guides/relations", icon: "mdi:graph-outline" },
          { text: "External destinations", link: "/guides/destinations", icon: "mdi:earth" },
          { text: "Extra sources", link: "/guides/allow", icon: "mdi:login-variant" },
          { text: "Ports and metrics", link: "/guides/ports", icon: "mdi:numeric" },
          { text: "Rule entities", link: "/guides/rules", icon: "mdi:file-certificate-outline" },
          { text: "Tailnet egress", link: "/guides/tailnet-egress", icon: "mdi:lan-connect" },
        ],
      },
      {
        text: "Shipping a policy",
        items: [
          { text: "Publish to GitHub", link: "/guides/publish", icon: "mdi:github" },
          { text: "Check a change locally", link: "/guides/check-locally", icon: "mdi:console" },
          { text: "Restrict where policies come from", link: "/guides/restrict-locations", icon: "mdi:shield-lock-outline" },
        ],
      },
      {
        text: "Using the frontend",
        items: [
          { text: "The console and entity cards", link: "/guides/policy-console", icon: "mdi:view-dashboard-outline" },
        ],
      },
    ],
  },

  {
    text: "Understanding",
    icon: "mdi:lightbulb",
    items: [
      { text: "From catalog to policy", link: "/understanding/catalog-to-policy", icon: "mdi:transit-connection-variant" },
      { text: "Why gateways run the other way", link: "/understanding/gateways", icon: "mdi:swap-horizontal" },
      { text: "Cilium identities you'll meet", link: "/understanding/identities", icon: "mdi:card-account-details-outline" },
      { text: "FQDN rules and the DNS proxy", link: "/understanding/dns-proxy", icon: "mdi:dns-outline" },
      { text: "Excluded namespaces", link: "/understanding/excluded-namespaces", icon: "mdi:door-open" },
    ],
  },

  {
    text: "Reference",
    icon: "mdi:book",
    items: [
      {
        text: "Catalog",
        items: [
          { text: "kind: Cilium", link: "/reference/cilium-entity", icon: "mdi:file-certificate-outline" },
          { text: "Annotations", link: "/reference/annotations", icon: "mdi:tag-text-outline" },
          { text: "Peer syntax", link: "/reference/peers", icon: "mdi:account-arrow-right-outline" },
          { text: "Port syntax", link: "/reference/ports", icon: "mdi:numeric" },
          { text: "Relations", link: "/reference/relations", icon: "mdi:graph-outline" },
          { text: "Diagnostics", link: "/reference/diagnostics", icon: "mdi:alert-outline" },
        ],
      },
      {
        text: "Backend",
        items: [
          { text: "Rendered manifests", link: "/reference/manifests", icon: "mdi:file-code-outline" },
          { text: "Configuration", link: "/reference/configuration", icon: "mdi:file-cog-outline" },
          { text: "HTTP API", link: "/reference/http-api", icon: "mdi:api" },
          { text: "backstage-cilium-render", link: "/reference/cli", icon: "mdi:console" },
        ],
      },
      {
        text: "Frontend",
        items: [{ text: "Extensions", link: "/reference/frontend-extensions", icon: "mdi:puzzle-outline" }],
      },
    ],
  },

  {
    text: "More",
    icon: "mdi:dots-horizontal",
    items: [
      {
        text: "npm packages",
        link: "https://www.npmjs.com/search?q=%40spechtlabs%2Fbackstage-plugin-cilium",
        target: "_blank",
        rel: "noopener noreferrer",
        icon: "mdi:npm",
      },
      {
        text: "Releases",
        link: "https://github.com/SpechtLabs/backstage-plugin-cilium/releases",
        target: "_blank",
        rel: "noopener noreferrer",
        icon: "mdi:tag-outline",
      },
      {
        text: "Report an issue",
        link: "https://github.com/SpechtLabs/backstage-plugin-cilium/issues/new",
        target: "_blank",
        rel: "noopener noreferrer",
        icon: "mdi:bug-outline",
      },
    ],
  },
]);
