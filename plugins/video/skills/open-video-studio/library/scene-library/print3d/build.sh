#!/bin/sh
# Build the 3D printer. Needs clang 16 or newer with wasm-ld (on Ubuntu: apt install clang lld). Only for people who change print.cpp.
set -e
cd "$(dirname "$0")"
${CLANG:-clang++} --target=wasm32 -std=c++20 -O3 -ffast-math -msimd128 -mbulk-memory -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -fno-builtin-memmove -nostdlib -Wall \
  -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=1048576 -o print.wasm print.cpp
node -e '
const fs = require("fs"), crypto = require("crypto"), source = crypto.createHash("sha256").update(fs.readFileSync("print.cpp", "utf8").replace(/\r\n/g, "\n")).digest("hex");
fs.writeFileSync("../engine/print3d-code.js", `// Made by print3d/build.sh from print3d/print.cpp. Do not edit by hand.\nexport const SOURCE = "${source}";\nexport default "${fs.readFileSync("print.wasm").toString("base64")}";\n`);'
rm print.wasm
echo "Wrote engine/print3d-code.js"
