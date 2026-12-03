#!/usr/bin/env bash
# Invoked through sudo + timeout by install-browser.cjs on an ephemeral CI runner.
set -euo pipefail
node_binary=$1
profile_runner=$2
export DEBIAN_FRONTEND=noninteractive
# Playwright chooses its own OS libraries/fonts for the pinned package version.
# Its initial apt-get update also supplies the following PDF-tool installation.
"$node_binary" "$profile_runner" run browser -- playwright install-deps chromium
apt-get install -y --no-install-recommends poppler-utils
