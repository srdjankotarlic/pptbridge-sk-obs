#!/bin/bash
# Build once from the shared Mac sources, then exercise the x86_64 code paths.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
obs="${OBS_APP_DIR:?Set OBS_APP_DIR to the Intel OBS.app}"
headers="${OBS_SOURCE_DIR:?Set OBS_SOURCE_DIR to the OBS headers checkout}"
build="${PPTBRIDGE_INTEL_BUILD_DIR:-$root/native-plugin/build-intel}"
out="${PPTBRIDGE_INTEL_TEST_DIR:-$build/qa}"
mkdir -p "$out"
cmake -S "$root/native-plugin" -B "$build" -UOBS_INCLUDE_DIR -UOBS_FRONTEND_INCLUDE_DIR -DCMAKE_BUILD_TYPE=RelWithDebInfo \
  -DCMAKE_OSX_ARCHITECTURES=x86_64 -DCMAKE_OSX_DEPLOYMENT_TARGET=12.0 \
  -DOBS_APP_DIR="$obs" -DOBS_SOURCE_DIR="$headers"
cmake --build "$build" --parallel 4
obj="$build/CMakeFiles/pptbridge-obs.dir/src"
frameworks="$obs/Contents/Frameworks"
compile() {
  local name="$1" source="$2"
  shift 2
  clang++ -arch x86_64 -mmacosx-version-min=12.0 -std=c++17 -O2 -fobjc-arc \
    -I"$headers/libobs" -I"$headers/frontend/api" -I"$headers/UI/obs-frontend-api" \
    -I"$build/generated" -I"$(brew --prefix)/include" \
    -F"$frameworks" -Wl,-rpath,"$frameworks" -framework libobs \
    -framework Foundation -framework AppKit -framework PDFKit -framework CoreGraphics \
    "$frameworks/obs-frontend-api.dylib" "$source" "$@" -o "$out/$name"
}
for name in render_smoke invalid_input_smoke; do
  compile "$name" "$root/native-plugin/tests/$name.mm" "$obj/presentation_document.mm.o"
done
compile registry_smoke "$root/native-plugin/tests/registry_smoke.mm" \
  "$obj/presentation_document.mm.o" "$obj/pptbridge_registry.cpp.o"
for name in osc_control_smoke osc_feedback_smoke; do
  compile "$name" "$root/native-plugin/tests/$name.cpp" "$obj/pptbridge_osc_server.cpp.o"
done
compile macos_module_smoke "$root/native-plugin/tests/macos_module_smoke.cpp"

python3 - "$out/three-pages.pdf" <<'PY'
import sys
from pathlib import Path
# A self-contained three-page PDF fixture with different page sizes and rotation.
objects = [b'<< /Type /Catalog /Pages 2 0 R >>',
           b'<< /Type /Pages /Kids [3 0 R 5 0 R 7 0 R] /Count 3 >>']
for index, (width, height, angle) in enumerate(((640, 360, 0), (360, 640, 0), (640, 360, 90))):
    stream = f'{index / 3} 0.4 0.8 rg 10 10 {width - 20} {height - 20} re f'.encode()
    objects.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {width} {height}] /Rotate {angle} /Contents {4 + index * 2} 0 R >>'.encode())
    objects.append(f'<< /Length {len(stream)} >>\nstream\n'.encode() + stream + b'\nendstream')
data = bytearray(b'%PDF-1.4\n')
offsets = [0]
for i, obj in enumerate(objects, 1):
    offsets.append(len(data))
    data += f'{i} 0 obj\n'.encode() + obj + b'\nendobj\n'
xref = len(data)
data += f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode()
for offset in offsets[1:]: data += f'{offset:010d} 00000 n \n'.encode()
data += f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
Path(sys.argv[1]).write_bytes(data)
PY

for name in invalid_input_smoke registry_smoke osc_control_smoke osc_feedback_smoke; do
  "$out/$name" > "$out/$name.log" 2>&1
  echo "$name: PASS"
done
PPTBRIDGE_TEST_EXPORT_CUES=1 "$out/render_smoke" "$out/three-pages.pdf" > "$out/render_smoke.log" 2>&1
echo 'PDF render, Presenter layouts, navigation, black screen and cue export: PASS'
bundle="$build/bundle/pptbridge-obs.plugin"
"$out/macos_module_smoke" "$bundle/Contents/MacOS/pptbridge-obs" "$bundle/Contents/Resources" > "$out/macos_module_smoke.log" 2>&1
echo 'Dynamic Intel module load and both source registrations: PASS'
python3 "$root/native-plugin/tests/audit_guardrails.py"
