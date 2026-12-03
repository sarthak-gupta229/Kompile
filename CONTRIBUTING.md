# Contributing to Kompile

## Local setup

Fork the repository, clone your fork, and follow the [local setup guide](README.md#getting-started) to configure MongoDB and run the client and server. Create a branch from `main` for your change.

## Reporting bugs and proposing changes

Check existing issues before opening a new one. For a bug, include the steps to reproduce it, the behavior you expected, and what happened. Include your browser or Node.js version when relevant. For a feature request, describe the problem and how the proposed change would help.

## Opening a pull request

Keep the pull request focused and target `main`. Describe what changed, link any related issue, and explain how you verified the change. Include screenshots for visible UI changes. Keep local environment files, credentials, and personal data out of commits and examples.

Run these checks from the repository root before opening the pull request:

```bash
npm --prefix client ci
npm --prefix client run lint
npm --prefix client run build
npm --prefix server ci
node --check server/src/index.js
```
