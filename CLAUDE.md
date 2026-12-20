# design-system

Shared tokens, Nuxt UI theme and components for ftovaro's dashboards (control-center, expenses-hub). See [README.md](README.md). Public repo: nothing private or app-specific goes here (no hostnames, names, data). UI text Spanish; code, docs, commits, issues and PRs English.

Work is tracked on https://github.com/users/ftovaro/projects/6 (`GH_TOKEN=$(gh auth token -u ftovaro)` for gh). Branches `<type>/<issue>-<slug>`, PRs `Closes #n`. Use the `modern-web-guidance` skill before frontend changes and the `dataviz` skill for charts. Release: bump `version` in package.json, tag `vX.Y.Z`, push the tag, then update the apps' pinned tag.
