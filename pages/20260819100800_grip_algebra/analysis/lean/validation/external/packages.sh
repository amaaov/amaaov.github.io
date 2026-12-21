#!/bin/sh
set -eu
mkdir -p "${1:?Supply a separate workspace for the external packages}"
cd "$1"
unpack() {
    label=${1##*/}
    if [ ! -f "$label.tgz" ]; then
        curl -fsSL "https://registry.npmjs.org/$1/-/$label-$2.tgz" -o "$label.tgz"
    fi
    printf '%s  %s.tgz\n' "$3" "$label" | shasum -a 256 -c -
    mkdir "$label"
    tar -xzf "$label.tgz" -C "$label" --strip-components=1
}

unpack jmlib 2.0.1 c40cd7efefa28f34d363705046a51655f4202e3336c308c9069ae45c0f22c8d7
unpack @juggling-tools/simulator 1.1.0 f7282e0d8c11780050a8a015e818729061ff1ed4544ccb99b884d6712d05f425
unpack siteswap-generator 0.2.0 cacaca2726b6d7fb0bbbfec4acbe8af86e0a15042b466768eb7756f423751d09
unpack lazyarray-lite 0.2.0 13906d51f683c419f256c9302bc371dc6f693312450cd7d851ff9322b11810f0
unpack siteswap.js 0.4.1 9d5a89a57c65d1dbf7c358c385c2d20b526845639e41c33575a2aed4506f5f45
unpack siteswap 0.1.0 f9d1328999aa44ab6e1412ca35ba7ca46aec9cc5ee7b4d433c8ce81e001b69ae
unpack universal-siteswap 0.0.2 a973eb961da060b070afe8bdd9bbcda65f8578b9600fa399693102d71e628590
