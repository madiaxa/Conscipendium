#!/bin/sh
set -eu
exec qemu-system-x86_64 -machine pc -accel tcg -cpu qemu64 \
    -m 64M -smp 1 -display none -monitor none -serial stdio \
    -nic none -no-reboot -kernel reed.bin
