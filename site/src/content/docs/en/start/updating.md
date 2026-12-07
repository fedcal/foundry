---
title: Update Foundry
description: How to receive a new Foundry release, turn on auto-update, pin the marketplace to a tag, and what the per-plugin tags mean for dependency ranges.
sidebar:
  order: 6
last_reviewed: "2026-12-07"
---

Foundry is a git-hosted Claude Code marketplace. Publishing a release means pushing it to
`fedcal/foundry`; there is no separate upload. What reaches you, and when, is decided on your side.
Every command below is from the official Claude Code documentation
([publish](https://code.claude.com/docs/en/plugins/publish),
[host a marketplace](https://code.claude.com/docs/en/plugins/host-marketplace),
[plugin dependencies](https://code.claude.com/docs/en/plugins/dependencies); retrieved 2026-12-07),
and the add, install and list commands were also run against the 0.2.9 tag with Claude Code 2.1.332
in an empty configuration directory.

## Add and install

```bash
claude plugin marketplace add fedcal/foundry
claude plugin install foundry-core@foundry
claude plugin install foundry-dev@foundry     # optional; every vertical needs enabling, see Install Foundry
```

The same can be typed inside a session as `/plugin marketplace add fedcal/foundry` and
`/plugin install foundry-core@foundry`. See [Install Foundry](/foundry/en/start/installation/) for
what to install and enable.

## Update

An update is not automatic. Run, in your shell:

```bash
claude plugin update foundry-core@foundry
claude plugin update foundry-dev@foundry     # one command per installed plugin
```

Claude Code installs a new copy **only when the `version` in that plugin's `plugin.json` changed**.
Foundry bumps all thirteen plugins to the release number on every release, so every installed
plugin has a new version after each release. If you run the command and get
`... is already at the latest version`, you already have it.

There is no command that updates every plugin at once. To update everything you installed from the
marketplace in one go, open `/plugin`, go to the **Marketplaces** tab, select `foundry` and choose
**Update marketplace**. Without that, `/plugin marketplace update foundry` refreshes the listing in
a session. Restart Claude Code or run `/reload-plugins` to load the new version.

## Turn on auto-update

Auto-update is **off by default for third-party marketplaces**, and Foundry is one. The marketplace
file has no field that turns it on; you do it:

1. In a session, run `/plugin` and open the **Marketplaces** tab.
2. Select `foundry`.
3. Turn on auto-update.

From then on, after a session starts, Claude Code refreshes the marketplace and updates the plugins
you installed from it, and tells you with `Plugin updated: <name> · Run /reload-plugins to apply`.
An administrator can set `"autoUpdate": true` on the marketplace's `extraKnownMarketplaces` entry
in managed settings instead. See
[Keep plugins updated](https://code.claude.com/docs/en/plugins/discover-plugins#keep-plugins-updated)
and [Turn on auto-update](https://code.claude.com/docs/en/plugins/host-marketplace#turn-on-auto-update).

Think before turning it on for a tool whose hooks block tool calls: a release can change what is
blocked. The [changelog](/foundry/en/project/changelog/) says what each release changed.

## Pin the marketplace to a release

Append `#<ref>` to the marketplace source to pin it to a branch or tag:

```bash
claude plugin marketplace add fedcal/foundry#v0.2.9
```

You then read the catalog as it stood at that tag, and install the versions it lists. Foundry's own
release workflow does exactly this after each release, in an empty configuration directory, to prove
that the tag installs. To change the pin, remove the marketplace with
`claude plugin marketplace remove foundry` and add it again with the new ref.

## What the per-plugin tags are for

Twelve of the thirteen plugins declare a dependency on the kernel with a version range:
`foundry-core` `^0.2.0`. Claude Code resolves a range against git tags named
`<plugin-name>--v<version>` on the repository that hosts the plugin. Foundry's plugins use
relative-path sources, so those tags live in `fedcal/foundry`, beside the release tag `vX.Y.Z`:

| Tag | Meaning |
|---|---|
| `vX.Y.Z` | The release of the whole repository. The identity of a release; never moved. |
| `foundry-core--vX.Y.Z` (and one per plugin, thirteen in all) | The same commit, named so a dependency range can find it. |

What the documentation says happens, and why the tags matter:

- With a matching tag, the install resolves the range to the **highest matching tag**, for example
  the newest `foundry-core--v0.2.*`.
- With no matching tag and a relative-path source, the install falls back to the marketplace's
  current copy and checks the range when the plugin loads. If that copy is outside the range, the
  dependent plugin stays disabled and `claude plugin list` shows `Requires "foundry-core@foundry" ...`.
- `claude plugin list` shows a tag-resolved dependency with a 12-character commit suffix on its
  version, such as `2.1.0-8713c5b11005`.

The tags exist from release 0.2.9 onward, created by the release workflow (see
[Release process](/foundry/en/project/releasing/)); the 0.2.9 tags were created by hand after the
release. Releases before 0.2.9 have no per-plugin tags, and so fall under the second case.

To check what you have:

```bash
claude plugin list
git ls-remote --tags https://github.com/fedcal/foundry.git 'foundry-core--v*'
```

## When an update does not arrive

| Symptom | Cause | Action |
|---|---|---|
| `already at the latest version` but the repository has a newer release | The marketplace is pinned to a tag with `#ref` | Re-add it with the newer ref, or without a ref to follow the default branch |
| The version did not change after an update | The plugin loads in place from a local-path marketplace; `version` does not control that | Use the git source `fedcal/foundry` |
| Installing a vertical fails or is disabled with `Requires "foundry-core@foundry"` | The kernel version is outside the `^0.2.0` range | Update `foundry-core` to the same release |
| Clone fails over SSH | No GitHub SSH key | Set `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` |
