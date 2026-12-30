import os
import select
import subprocess
import time

vm = subprocess.Popen(["sh", "run.sh"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)

def until(marker):
    data = bytearray()
    deadline = time.monotonic() + 10
    while not data.endswith(marker):
        remaining = deadline - time.monotonic()
        if remaining <= 0 or not select.select([vm.stdout], [], [], remaining)[0]:
            raise TimeoutError(bytes(data))
        chunk = os.read(vm.stdout.fileno(), 512)
        if not chunk:
            raise RuntimeError(("guest exited", bytes(data)))
        data.extend(chunk)
    print(data.decode("ascii"), end="")
    return bytes(data)

try:
    assert b"Reed ready" in until(b"> ")
    for command, expected in [
        (b"put note blue sky", b"stored"),
        (b"get note", b"blue sky"),
        (b"ls", b"note 8"),
        (b"rm note", b"removed"),
        (b"get note", b"missing"),
        (b"run 1", b"started 0"),
        (b"jobs", b"0 0 0"),
    ]:
        vm.stdin.write(command + b"\r")
        vm.stdin.flush()
        response = until(b"> ")
        assert b"\r\n" + expected + b"\r\n" in response
    vm.stdin.write(b"halt\r")
    vm.stdin.flush()
    until(b"parked\r\n")
finally:
    vm.terminate()
    try:
        vm.wait(timeout=3)
    except subprocess.TimeoutExpired:
        vm.kill()
        vm.wait()
