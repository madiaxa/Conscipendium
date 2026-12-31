import struct
from pathlib import Path

image = Path("reed.bin").read_bytes()
magic, flags, check, header, base, end, limit, start = struct.unpack_from("<8I", image)
assert magic == 0x1BADB002 and flags == 0x10000
assert (magic + flags + check) % 2**32 == 0
assert header == base == 0x100000
assert end == base + len(image)
assert base + 32 == start < end < limit < 0x200000
print(f"{len(image)} bytes, entry {start:#x}, RAM ends at {limit:#x}")
