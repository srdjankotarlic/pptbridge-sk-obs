#!/bin/bash
# This test writes the disposable CI runner's OBS configuration, never a user's.
set -euo pipefail
test "${CI:-}" = true
test "$(uname -m)" = x86_64
test "$(sysctl -in sysctl.proc_translated 2>/dev/null || echo 0)" != 1
root="$(cd "$(dirname "$0")/.." && pwd)"
config="$HOME/Library/Application Support/obs-studio"
mkdir -p "$config/plugins" "$config/plugin_config/obs-websocket"
ditto "$root/native-plugin/build-intel/bundle/pptbridge-obs.plugin" "$config/plugins/pptbridge-obs.plugin"
codesign --force --deep --sign - "$config/plugins/pptbridge-obs.plugin"
cat > "$config/user.ini" <<'EOF'
[General]
FirstRun=true
EOF
cat > "$config/global.ini" <<'EOF'
[General]
MacOSPermissionsDialogLastShown=1
EnableAutoUpdates=false
[Video]
Renderer=OpenGL
EOF
cat > "$config/plugin_config/obs-websocket/config.json" <<'EOF'
{"server_enabled":true,"server_port":4455,"auth_required":false,"alerts_enabled":false}
EOF
"$OBS_APP_DIR/Contents/MacOS/OBS" --disable-updater --disable-shutdown-check > "$RUNNER_TEMP/intel-obs.log" 2>&1 &
obs_pid=$!
cleanup() {
  kill -TERM "$obs_pid" 2>/dev/null || true
  tail -n 60 "$RUNNER_TEMP/intel-obs.log"
}
trap cleanup EXIT
ready=false
for attempt in $(seq 1 60); do
  if nc -z 127.0.0.1 4455; then ready=true; break; fi
  kill -0 "$obs_pid" 2>/dev/null || break
  sleep 1
done
test "$ready" = true
cd "$RUNNER_TEMP"
node "$root/qa/obs-pdf-runtime-smoke.mjs" "$root/native-plugin/build-intel/qa/three-pages.pdf"
