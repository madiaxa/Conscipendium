#!/bin/sh
set -eu
target=x86_64-unknown-none
host=$(rustc -vV | sed -n 's/^host: //p')
tools="$(rustc --print sysroot)/lib/rustlib/$host/bin"
rustc --edition 2024 --target "$target" -C opt-level=2 \
    -C panic=abort -C relocation-model=static -C link-arg=-Tlayout.ld \
    main.rs -o reed.elf
"$tools/rust-objcopy" -O binary reed.elf reed.bin
