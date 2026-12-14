#!/usr/bin/env bash
# Requires Node, a C++17 compiler, Embree 4, Python with Pillow. Only for regenerating assets.
set -eu
cd "$(dirname "$0")/.."
node tools/export.mjs
python3 tools/encode.py --masks
${CXX:-g++} -O3 -std=c++17 -fopenmp tools/light.cpp -o .tmp/bake ${EMBREE_FLAGS:--lembree4}
OMP_NUM_THREADS="${OMP_NUM_THREADS:-6}" .tmp/bake "${1:-2}"
python3 tools/encode.py
