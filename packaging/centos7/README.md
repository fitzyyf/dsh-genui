# dsh-genui CentOS 7.9 offline package

This directory contains an offline installer for the DeepSeek Harness plugin `dsh-genui`.

## Contents

- `dsh-genui-<version>.tgz` — standard plugin tarball built from the repo
- `install.sh` — offline installer for CentOS 7.9 / bash 4.2
- `README.md` — short English notes
- `帮助手册.md` — Chinese delivery/install manual
- `SHA256SUMS` — checksums for the package files

For a Chinese delivery/install manual, see `帮助手册.md`.

## Notes

- The plugin has no runtime npm dependencies.
- The package does not include `node_modules`, source files, or build tools.
- Installation uses `dsh plugin --profile <profile> add <tarball> --offline`, so it does not need network access.

## Install on CentOS 7.9

1. Copy the extracted folder to the target machine.
2. Run:

```bash
./install.sh web
```

Or for another profile:

```bash
./install.sh headless
```

If `dsh` is not in `PATH`, set it explicitly:

```bash
DSH_BIN=/path/to/dsh ./install.sh web
```

3. Restart DeepSeek Harness or start a new session/profile.

## Verify checksums

```bash
shasum -a 256 -c SHA256SUMS
```

## Uninstall / rollback

Use the normal DSH plugin removal flow for the target profile, or remove the installed package entry from the profile and restart DSH.
