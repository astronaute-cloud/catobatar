# Security policy

## Supported versions

Only the latest published version of `catobatar` gets security fixes.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.
Use GitHub's private reporting instead: **Security → Report a vulnerability** on this repository.

You can expect a first answer within a week. Once fixed, the issue is disclosed in the release notes with credit, if you want it.

## Scope

catobatar returns SVG strings. Relevant reports include anything that lets an input (`name`, `title`, `backgroundColor`, `traits`…) inject markup or script into the output.
