#!/usr/bin/env bash
# Job-local APT sources for the pinned Ubuntu browser jobs. Original sources stay intact.
set -euo pipefail
apt_root=${1:-/etc/apt}
release_file=${2:-/etc/os-release}
[[ -d "$apt_root" && -f "$release_file" ]] || { echo 'APT directory or OS release file is missing.' >&2; exit 1; }
# GitHub browser jobs are pinned to this Playwright-supported image.
. "$release_file"
[[ "${ID:-}" == ubuntu && "${VERSION_ID:-}" == 24.04 && "${VERSION_CODENAME:-}" == noble ]] || { echo 'Browser APT setup requires the pinned Ubuntu 24.04 (noble) runner.' >&2; exit 1; }
apt_root=$(realpath "$apt_root")
[[ "$apt_root" != *\"* && "$apt_root" != *\\* && "$apt_root" != *$'\n'* ]] || { echo 'Unsupported APT directory name.' >&2; exit 1; }
mkdir -p "$apt_root/apt.conf.d" "$apt_root/campaignatlas"
cat > "$apt_root/campaignatlas/ubuntu.sources" <<'APT'
Types: deb
URIs: https://archive.ubuntu.com/ubuntu
Suites: noble noble-updates noble-backports noble-security
Components: main universe
Architectures: amd64
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
By-Hash: force
APT
cat > "$apt_root/apt.conf.d/80campaignatlas-network" <<APT
Acquire::Retries "2";
Acquire::Languages "none";
APT::Update::Error-Mode "any";
Acquire::http::Timeout "20";
Acquire::https::Timeout "20";
Dir::Etc::sourcelist "$apt_root/campaignatlas/ubuntu.sources";
Dir::Etc::sourceparts "-";
APT
printf '%s\n' 'Browser packages use signed Ubuntu 24.04 main/universe sources, content-addressed indexes and bounded downloads. Other source files are preserved.'
