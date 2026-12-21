#!/bin/sh
set -eu
root=${1:?Expected a directory containing jlab, gswap, commons.jar and ortools.jar}
mkdir -p "$root/classes"
find "$root/jlab/src/main/java" -name '*.java' -print0 |
  xargs -0 javac -proc:none -cp "$root/commons.jar:$root/ortools.jar:$root/classes" \
    -d "$root/classes" "$(dirname "$0")/JugglingLabProbe.java"
