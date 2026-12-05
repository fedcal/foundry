/**
 * Test shim: run the Foundry CLI as a person at an interactive terminal would, so the commands
 * that loosen an initialised project (`profile … --force`, `uninstall --apply --force`) can be
 * exercised from a test, which has no TTY. Usage: node as-person.mjs <cli.mjs> <args…>
 *
 * This is not a way around the rule in lib/profile-guard.mjs, and does not pretend to be: the TTY
 * check is a speed bump that keeps the Bash tool (which has no terminal) from loosening a project
 * by accident or on a prompt-injected instruction; guard-bash denies the known ways to fake one
 * next to the CLI. A shell that can run arbitrary code can always fake a terminal.
 */
import { pathToFileURL } from 'node:url';

const [, , cli, ...args] = process.argv;
Object.defineProperty(process.stdin, 'isTTY', { value: true, configurable: true });
process.argv = [process.argv[0], cli, ...args];
await import(pathToFileURL(cli).href);
