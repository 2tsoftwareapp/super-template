---
layout: home

hero:
  name: Super Template
  text: Web, admin and mobile. One backend.
  tagline: A NestJS and PostgreSQL foundation with Next.js browser clients, a Flutter app, and a background worker. Explore the running interfaces, then follow the setup and architecture guides.
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: View architecture
      link: /guide/architecture
    - theme: alt
      text: GitHub
      link: https://github.com/2tsoftwareapp/super-template

features:
  - title: Accounts and sessions
    details: Registration, sign-in, rotating refresh tokens, password recovery and profile management. Browser clients use httpOnly cookies through a Next.js BFF.
  - title: Administration
    details: Manage users, inspect uploaded files, read notifications, and monitor or retry background jobs. Shared web components support light and dark themes.
  - title: PostgreSQL worker
    details: A durable queue with SKIP LOCKED claims, bounded retries, stale-claim recovery and completion guarded by the current claim timestamp.
  - title: Flutter client
    details: Native Android and iOS projects with secure refresh-token storage, session restoration, notifications and file uploads against the same API.
  - title: Database conventions
    details: Lifecycle-based master and transaction prefixes, Drizzle migrations, and a regression test that preserves legacy rows and indexes during table renames.
  - title: Development and delivery
    details: Local Compose services, Docker build targets, health checks, lint and type checks, API tests, browser UAT and Flutter tests.
---

## Product tour

The desktop clients share a component library and call the API through their
own browser-session boundary. The Flutter client connects directly with bearer tokens.

|                                  Administration                                   |                       Public web                        |
| :-------------------------------------------------------------------------------: | :-----------------------------------------------------: |
| ![Admin dashboard with account and job metrics](/screenshots/admin-dashboard.png) |      ![Public web home](/screenshots/web-home.png)      |
|              ![Admin user management](/screenshots/admin-users.png)               | ![Web account management](/screenshots/web-account.png) |

### Mobile preview

Captured from the Flutter app on an iOS simulator using the local API and seeded
demo account. The files screen shows a document uploaded through the API.

<div class="mobile-gallery">
  <figure><img src="/screenshots/mobile-login.png" alt="Flutter sign-in form" loading="lazy" /><figcaption>Sign in</figcaption></figure>
  <figure><img src="/screenshots/mobile-home.png" alt="Flutter account home" loading="lazy" /><figcaption>Account home</figcaption></figure>
  <figure><img src="/screenshots/mobile-notifications.png" alt="Flutter welcome notification" loading="lazy" /><figcaption>Notifications</figcaption></figure>
  <figure><img src="/screenshots/mobile-files.png" alt="Flutter uploaded document and upload action" loading="lazy" /><figcaption>Files</figcaption></figure>
</div>

See [Mobile](./guide/mobile) for setup, supported flows and the capture command.

## Demo video

A Remotion walkthrough built from product screenshots, with frame-driven motion.
This is an edited visual tour, not a recording of uninterrupted interaction.

<video controls playsinline preload="none" poster="/demo-poster.jpg" aria-label="Super-template product demo" style="width:100%;border-radius:12px">
  <source src="/demo.mp4" type="video/mp4" />
  Your browser does not support embedded video. <a href="/super-template/demo.mp4">Download the MP4.</a>
</video>

To change the scenes or regenerate the video, use `bun run video:studio` and
`bun run video:render`. Source: `scripts/demo/`. Review
[Remotion's licensing terms](https://www.remotion.dev/docs/license) for your organization.

## Documentation map

| Task                                        | Guide                                      |
| ------------------------------------------- | ------------------------------------------ |
| Install dependencies and run the stack      | [Getting started](./guide/getting-started) |
| Understand request flow and storage         | [Architecture](./guide/architecture)       |
| Implement a backend feature and its clients | [Add a feature](./guide/add-a-feature)     |
| Work with shared web components             | [Web conventions](./web-conventions/)      |
| Configure branding and application identity | [Customization](./guide/customizing)       |
| Run checks and acceptance tests             | [Testing](./guide/testing)                 |
| Deploy or upgrade an existing installation  | [Deployment](./guide/deployment)           |
| Diagnose a local setup issue                | [Troubleshooting](./guide/troubleshooting) |

The `main` branch is the single-database starter described here. The separate
`max` branch contains the enterprise variant; its capabilities are not implied
by this documentation.
