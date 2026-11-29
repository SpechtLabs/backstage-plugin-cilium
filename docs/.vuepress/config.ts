import { docsKitPlugin } from "@spechtlabs/docs-kit";
import { viteBundler } from "@vuepress/bundler-vite";
import { defineUserConfig } from "vuepress";
import { plumeTheme } from "vuepress-theme-plume";

// Where the site is served. The sitemap, the SEO tags and every page's
// canonical link are built from it.
const hostname = "https://backstage-cilium.specht-labs.de";

export default defineUserConfig({
  base: "/",
  lang: "en-US",
  title: "Cilium for Backstage",
  description:
    "Render a Kubernetes cluster's Cilium network policies from the Backstage software catalog: a default deny, and an allow for every flow the catalog knows about.",

  head: [
    [
      "meta",
      {
        name: "description",
        content:
          "Cilium for Backstage is a set of Backstage plugins that render a Kubernetes cluster's Cilium network policies from the software catalog. Flows come from the relations the catalog already has (consumesApi, dependsOn) and from a few annotations. Backstage writes a default deny and one CiliumClusterwideNetworkPolicy per Component or Resource, shows who reaches whom, and keeps a pull request open with the manifests in the repository they are applied from.",
      },
    ],
    ["link", { rel: "icon", type: "image/png", href: "/images/specht.png" }],
  ],

  bundler: viteBundler(),
  shouldPrefetch: false,

  plugins: [
    // The shared components (contributors, releases, list comparison, terminal
    // and the rest), with contributors and releases fetched from GitHub at
    // build time
    docsKitPlugin({ github: { repos: ["SpechtLabs/backstage-plugin-cilium"] } }),
  ],

  theme: plumeTheme({
    hostname,
    plugins: {
      // Every page's canonical link is the hostname plus its path.
      seo: { canonical: hostname },
    },

    docsRepo: "https://github.com/SpechtLabs/backstage-plugin-cilium",
    docsDir: "docs",
    docsBranch: "main",

    editLink: true,
    lastUpdated: false,
    contributors: false,

    cache: "filesystem",
    search: { provider: "local" },

    sidebar: {
      // Getting Started: from "what is this" to an enforced default deny.
      "/getting-started/": [
        {
          text: "Getting Started",
          icon: "mdi:rocket-launch",
          prefix: "/getting-started/",
          items: [
            { text: "What it is", link: "overview", icon: "mdi:eye" },
            { text: "Install the plugins", link: "install", icon: "mdi:package-variant-closed" },
            { text: "Your first policy", link: "first-policy", icon: "mdi:file-document-edit-outline", badge: "10 min" },
            { text: "Turn on the default deny", link: "default-deny", icon: "mdi:shield-lock-outline" },
          ],
        },
      ],

      // How-to Guides: task-oriented recipes.
      "/guides/": [
        {
          text: "Modelling a cluster",
          icon: "mdi:sitemap-outline",
          collapsed: false,
          prefix: "/guides/",
          items: [
            { text: "Endpoints and selectors", link: "endpoints", icon: "mdi:cube-outline" },
            { text: "Flows from relations", link: "relations", icon: "mdi:graph-outline" },
            { text: "External destinations", link: "destinations", icon: "mdi:earth" },
            { text: "Extra sources", link: "allow", icon: "mdi:login-variant" },
            { text: "Ports and metrics", link: "ports", icon: "mdi:numeric" },
            { text: "Rule entities", link: "rules", icon: "mdi:file-certificate-outline" },
            { text: "Tailnet egress", link: "tailnet-egress", icon: "mdi:lan-connect" },
          ],
        },
        {
          text: "Shipping a policy",
          icon: "mdi:source-pull",
          collapsed: false,
          prefix: "/guides/",
          items: [
            { text: "Publish to GitHub", link: "publish", icon: "mdi:github" },
            { text: "Check a change locally", link: "check-locally", icon: "mdi:console" },
            { text: "Restrict where policies come from", link: "restrict-locations", icon: "mdi:shield-lock-outline" },
          ],
        },
        {
          text: "Using the frontend",
          icon: "mdi:monitor-dashboard",
          collapsed: false,
          prefix: "/guides/",
          items: [{ text: "The console and entity cards", link: "policy-console", icon: "mdi:view-dashboard-outline" }],
        },
      ],

      // Understanding: why the plugin works the way it does.
      "/understanding/": [
        {
          text: "Understanding",
          icon: "mdi:lightbulb",
          collapsed: false,
          prefix: "/understanding/",
          items: [
            { text: "From catalog to policy", link: "catalog-to-policy", icon: "mdi:transit-connection-variant" },
            { text: "Why gateways run the other way", link: "gateways", icon: "mdi:swap-horizontal" },
            { text: "Cilium identities you'll meet", link: "identities", icon: "mdi:card-account-details-outline" },
            { text: "FQDN rules and the DNS proxy", link: "dns-proxy", icon: "mdi:dns-outline" },
            { text: "Excluded namespaces", link: "excluded-namespaces", icon: "mdi:door-open" },
          ],
        },
      ],

      // Reference: every field, annotation, key, endpoint and flag.
      "/reference/": [
        {
          text: "Catalog",
          icon: "mdi:book",
          collapsed: false,
          prefix: "/reference/",
          items: [
            { text: "kind: Cilium", link: "cilium-entity", icon: "mdi:file-certificate-outline" },
            { text: "Annotations", link: "annotations", icon: "mdi:tag-text-outline" },
            { text: "Peer syntax", link: "peers", icon: "mdi:account-arrow-right-outline" },
            { text: "Port syntax", link: "ports", icon: "mdi:numeric" },
            { text: "Relations", link: "relations", icon: "mdi:graph-outline" },
            { text: "Diagnostics", link: "diagnostics", icon: "mdi:alert-outline" },
          ],
        },
        {
          text: "Backend",
          icon: "mdi:server",
          collapsed: false,
          prefix: "/reference/",
          items: [
            { text: "Rendered manifests", link: "manifests", icon: "mdi:file-code-outline" },
            { text: "Configuration", link: "configuration", icon: "mdi:file-cog-outline" },
            { text: "HTTP API", link: "http-api", icon: "mdi:api" },
            { text: "backstage-cilium-render", link: "cli", icon: "mdi:console" },
          ],
        },
        {
          text: "Frontend",
          icon: "mdi:application-outline",
          collapsed: false,
          prefix: "/reference/",
          items: [{ text: "Extensions", link: "frontend-extensions", icon: "mdi:puzzle-outline" }],
        },
      ],
    },

    markdown: {
      collapse: true,
      timeline: true,
      mermaid: true,
      image: {
        figure: true,
        lazyload: true,
        mark: true,
        size: true,
      },
    },

    watermark: false,
  }),
});
