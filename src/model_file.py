"""Save the XOR network as a .safetensors file, then load and run it.

Run: python3 model_file.py      Needs network.py in the same folder.
"""
import json
import struct
from network import DATA, forward, initialize, train

# Tensor name, shape and first slot in the flat list of 17 parameters.
LAYOUT = [("W1", [2, 4], 0), ("b1", [4], 8), ("W2", [4], 12), ("b2", [1], 16)]


def count(shape):
    n = 1
    for size in shape:
        n *= size
    return n


def save(theta, path):
    header, data = {}, b""
    for name, shape, start in LAYOUT:
        n = count(shape)
        block = struct.pack(f"<{n}f", *theta[start:start+n])
        header[name] = {"dtype": "F32", "shape": shape,
                        "data_offsets": [len(data), len(data) + len(block)]}
        data += block
    text = json.dumps(header, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 8)          # pad so the data starts on a multiple of 8
    with open(path, "wb") as file:
        file.write(struct.pack("<Q", len(text)) + text + data)


def load(path):
    with open(path, "rb") as file:
        size, = struct.unpack("<Q", file.read(8))
        header = json.loads(file.read(size))
        data = file.read()
    theta = [0.0] * 17
    for name, shape, start in LAYOUT:
        entry = header[name]
        assert entry["dtype"] == "F32" and entry["shape"] == shape, name
        begin, end = entry["data_offsets"]
        n = count(shape)
        theta[start:start+n] = struct.unpack(f"<{n}f", data[begin:end])
    return theta


if __name__ == "__main__":
    trained = train(initialize(), DATA)
    save(trained, "xor.safetensors")
    loaded = load("xor.safetensors")
    print("Largest change", max(abs(a-b) for a, b in zip(trained, loaded)))
    for x, y in DATA:
        print(x, "target", y, "before", round(forward(trained, x)[2], 6),
              "after", round(forward(loaded, x)[2], 6))
