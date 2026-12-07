import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

const repo = "https://github.com/2tsoftwareapp/super-template";

const enNav = [
  { text: "Guide", link: "/guide/getting-started" },
  { text: "Design system", link: "/design-system/" },
  { text: "API", link: "/guide/api" },
  { text: "Deploy", link: "/guide/deployment" },
  { text: "Conventions", link: "/CONVENTIONS" },
  { text: "Web conventions", link: "/web-conventions/" },
];

const viNav = [
  { text: "Hướng dẫn", link: "/vi/guide/getting-started" },
  { text: "Design system", link: "/vi/design-system/" },
  { text: "API", link: "/vi/guide/api" },
  { text: "Triển khai", link: "/vi/guide/deployment" },
  { text: "Quy ước", link: "/vi/conventions" },
  { text: "Web conventions", link: "/vi/web-conventions/" },
];

const enSidebar = [
  {
    text: "Start here",
    items: [
      { text: "Getting started", link: "/guide/getting-started" },
      { text: "Architecture", link: "/guide/architecture" },
      { text: "Configuration", link: "/guide/configuration" },
      { text: "Make it yours", link: "/guide/customizing" },
    ],
  },
  {
    text: "Guides",
    items: [
      { text: "Add a feature", link: "/guide/add-a-feature" },
      { text: "Testing", link: "/guide/testing" },
    ],
  },
  {
    text: "Design system",
    items: [
      { text: "Overview", link: "/design-system/" },
      { text: "Tokens and theming", link: "/design-system/tokens" },
      { text: "Component catalog", link: "/design-system/components" },
      { text: "Adding components", link: "/design-system/adding-components" },
    ],
  },
  {
    text: "Backend",
    items: [
      { text: "API reference", link: "/guide/api" },
      { text: "Authentication", link: "/guide/auth" },
      { text: "Jobs and worker", link: "/guide/jobs" },
    ],
  },
  {
    text: "Clients",
    items: [
      { text: "Admin and web", link: "/guide/frontends" },
      { text: "Mobile", link: "/guide/mobile" },
    ],
  },
  {
    text: "Operate",
    items: [
      { text: "Deployment", link: "/guide/deployment" },
      { text: "Troubleshooting", link: "/guide/troubleshooting" },
    ],
  },
  {
    text: "Web conventions",
    items: [
      { text: "Overview", link: "/web-conventions/" },
      { text: "Project structure", link: "/web-conventions/project-structure" },
      { text: "Module boundaries", link: "/web-conventions/module-boundaries" },
      { text: "Naming", link: "/web-conventions/naming" },
      { text: "Config and utilities", link: "/web-conventions/config-and-utilities" },
      { text: "Composition", link: "/web-conventions/composition" },
      { text: "Logic layers", link: "/web-conventions/logic-layers" },
      { text: "State and effects", link: "/web-conventions/state-and-effects" },
      { text: "Error handling", link: "/web-conventions/error-handling" },
      { text: "Imports", link: "/web-conventions/imports" },
      { text: "BFF routes", link: "/web-conventions/bff-routes" },
      { text: "Data fetching", link: "/web-conventions/data-fetching" },
      { text: "Styling", link: "/web-conventions/styling" },
      { text: "Testing", link: "/web-conventions/testing" },
      { text: "Enforcement", link: "/web-conventions/enforcement" },
    ],
  },
  {
    text: "Rules",
    items: [
      { text: "Conventions", link: "/CONVENTIONS" },
      { text: "AGENTS.md (contract)", link: `${repo}/blob/main/AGENTS.md` },
    ],
  },
];

const viSidebar = [
  {
    text: "Bắt đầu",
    items: [
      { text: "Khởi động nhanh", link: "/vi/guide/getting-started" },
      { text: "Kiến trúc", link: "/vi/guide/architecture" },
      { text: "Cấu hình", link: "/vi/guide/configuration" },
      { text: "Biến thành của bạn", link: "/vi/guide/customizing" },
    ],
  },
  {
    text: "Hướng dẫn",
    items: [
      { text: "Thêm một tính năng", link: "/vi/guide/add-a-feature" },
      { text: "Kiểm thử", link: "/vi/guide/testing" },
    ],
  },
  {
    text: "Design system",
    items: [
      { text: "Tổng quan", link: "/vi/design-system/" },
      { text: "Token và theme", link: "/vi/design-system/tokens" },
      { text: "Danh mục component", link: "/vi/design-system/components" },
      { text: "Thêm component", link: "/vi/design-system/adding-components" },
    ],
  },
  {
    text: "Backend",
    items: [
      { text: "Tham chiếu API", link: "/vi/guide/api" },
      { text: "Xác thực", link: "/vi/guide/auth" },
      { text: "Jobs và worker", link: "/vi/guide/jobs" },
    ],
  },
  {
    text: "Client",
    items: [
      { text: "Admin và web", link: "/vi/guide/frontends" },
      { text: "Mobile", link: "/vi/guide/mobile" },
    ],
  },
  {
    text: "Vận hành",
    items: [
      { text: "Triển khai", link: "/vi/guide/deployment" },
      { text: "Xử lý sự cố", link: "/vi/guide/troubleshooting" },
    ],
  },
  {
    text: "Web conventions",
    items: [
      { text: "Tổng quan", link: "/vi/web-conventions/" },
      { text: "Project structure", link: "/vi/web-conventions/project-structure" },
      { text: "Module boundaries", link: "/vi/web-conventions/module-boundaries" },
      { text: "Naming", link: "/vi/web-conventions/naming" },
      { text: "Config và utilities", link: "/vi/web-conventions/config-and-utilities" },
      { text: "Composition", link: "/vi/web-conventions/composition" },
      { text: "Logic layers", link: "/vi/web-conventions/logic-layers" },
      { text: "State và effects", link: "/vi/web-conventions/state-and-effects" },
      { text: "Error handling", link: "/vi/web-conventions/error-handling" },
      { text: "Imports", link: "/vi/web-conventions/imports" },
      { text: "BFF routes", link: "/vi/web-conventions/bff-routes" },
      { text: "Data fetching", link: "/vi/web-conventions/data-fetching" },
      { text: "Styling", link: "/vi/web-conventions/styling" },
      { text: "Testing", link: "/vi/web-conventions/testing" },
      { text: "Enforcement", link: "/vi/web-conventions/enforcement" },
    ],
  },
  {
    text: "Quy tắc",
    items: [
      { text: "Quy ước", link: "/vi/conventions" },
      { text: "AGENTS.md (hợp đồng)", link: `${repo}/blob/main/AGENTS.md` },
    ],
  },
];

export default withMermaid({
  ...defineConfig({
    title: "Super Template",
    description:
      "Lean four-surface starter: NestJS API, Next.js web and admin, Flutter mobile, Postgres worker.",
    base: "/super-template/",
    cleanUrls: true,
    ignoreDeadLinks: "localhostLinks",
    lastUpdated: true,
    srcExclude: ["**/node_modules/**"],
    locales: {
      root: {
        label: "English",
        lang: "en",
        themeConfig: { nav: enNav, sidebar: enSidebar },
      },
      vi: {
        label: "Tiếng Việt",
        lang: "vi",
        link: "/vi/",
        themeConfig: {
          nav: viNav,
          sidebar: viSidebar,
          outline: { label: "Trên trang này" },
          editLink: { pattern: `${repo}/edit/main/docs/:path`, text: "Sửa trang này trên GitHub" },
          docFooter: { prev: "Trang trước", next: "Trang sau" },
          lastUpdated: { text: "Cập nhật lần cuối" },
          returnToTopLabel: "Về đầu trang",
          darkModeSwitchLabel: "Giao diện",
          sidebarMenuLabel: "Menu",
          langMenuLabel: "Ngôn ngữ",
        },
      },
    },
    themeConfig: {
      socialLinks: [{ icon: "github", link: repo }],
      editLink: { pattern: `${repo}/edit/main/docs/:path` },
      search: { provider: "local" },
    },
  }),
  mermaid: { theme: "neutral" },
});
