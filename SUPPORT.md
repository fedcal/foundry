# Getting support

Foundry is a personal open source project. There is no support contract and no on-call.

## Where to ask

| You want to | Go to |
|---|---|
| Ask how to use Foundry, or float an idea | [GitHub Discussions](https://github.com/fedcal/foundry/discussions) |
| Report something that behaves differently from the documentation | [Open a bug](https://github.com/fedcal/foundry/issues/new?template=bug.yml) |
| Report a wrong or missing documentation page | [Documentation is wrong](https://github.com/fedcal/foundry/issues/new?template=docs-wrong.yml) or [Documentation is missing](https://github.com/fedcal/foundry/issues/new?template=docs-missing.yml) |
| Report a vulnerability | [`SECURITY.md`](./SECURITY.md); never a public issue |
| Report a Code of Conduct problem | [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) |

Search the [documentation site](https://fedcal.github.io/foundry/) first, in particular
[Troubleshoot a Foundry error](https://fedcal.github.io/foundry/en/how-to/troubleshooting/) and
[Limits](https://fedcal.github.io/foundry/en/start/limits/).

## What to include

Run `foundry doctor` and paste the whole output. There is no bare `foundry` command on PATH. Inside
Claude Code's Bash tool, run `node "${CLAUDE_PLUGIN_ROOT}/bin/foundry.mjs" doctor`; in a checkout of
this repository, run `node plugins/foundry-core/bin/foundry.mjs doctor`. Add:

- the output of `node --version` and `claude --version`;
- your operating system;
- the exact command or prompt, and the exact output or message;
- the Foundry plugin version.

Redact secrets, private repository names and private paths before you paste.

## What to expect

> **PROPOSAL for the maintainer. Not a commitment until you edit this block.** The repository
> states a response target only for security reports ([`SECURITY.md`](./SECURITY.md)). Proposed
> wording for everything else: "Best effort, usually a reply within two weeks. Only the latest
> release is supported." Set the figures you can keep, or delete the block.
