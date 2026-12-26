#!/bin/sh
# Build the 3D printer. Needs clang 16 or newer with wasm-ld (on Ubuntu: apt install clang lld). Only for people who change print.cpp.
# sh build.sh --check   builds again and says whether engine/print3d-code.js is exactly that. Another version of clang gives other bytes: the file was made with Ubuntu clang 18.1.3
set -e
trap 'rm -f print.wasm' EXIT
cd "$(dirname "$0")"
${CLANG:-clang++} --target=wasm32 -std=c++20 -O3 -ffast-math -msimd128 -mbulk-memory -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -fno-builtin-memmove -nostdlib -Wall \
  -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=1048576 -o print.wasm print.cpp
node -e '
const file = "../engine/print3d-code.js", fs = require("fs"), crypto = require("crypto"), source = crypto.createHash("sha256").update(fs.readFileSync("print.cpp", "utf8").replace(/\r\n/g, "\n")).digest("hex");
const made = `// Made by print3d/build.sh from print3d/print.cpp. Do not edit by hand.\nexport const SOURCE = "${source}";\nexport default "${fs.readFileSync("print.wasm").toString("base64")}";\n`;
if (process.argv[1] !== "--check") { fs.writeFileSync(file, made); console.log("Wrote engine/print3d-code.js"); }
else { const same = fs.readFileSync(file, "utf8") === made; console.log(same ? "OK: engine/print3d-code.js comes from print.cpp" : "DIFFERENT: engine/print3d-code.js was not made from this print.cpp with this compiler"); process.exitCode = same ? 0 : 1; }' -- "$@"
