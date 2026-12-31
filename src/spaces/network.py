"""Train a 2-4-1 XOR network with Python 3 and the standard library.

Run: python3 network.py
Matrices use input rows and output columns. The loss is a batch mean.
"""
from math import exp, log1p, tanh, sin

DATA = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]
H = 4


def initialize(seed=1):
    # A reproducible sequence for matching the browser experiment.
    # For real experiments sample independent random weights instead.
    return [sin((k + 1) * 17 + seed) * 0.9 if k < 8 or 12 <= k < 16
            else 0.0 for k in range(17)]


def sigmoid(z):
    a = exp(-abs(z))
    return 1 / (1 + a) if z >= 0 else a / (1 + a)


def forward(theta, x):
    # W1: slots 0..7, b1: 8..11, W2: 12..15, b2: 16
    h = [tanh(sum(x[i] * theta[i*H+j] for i in range(2)) + theta[8+j])
         for j in range(H)]
    z = sum(h[j] * theta[12+j] for j in range(H)) + theta[16]
    return h, z, sigmoid(z)


def loss_and_grad(theta, batch):
    grad = [0.0] * len(theta)
    loss = 0.0
    for x, y in batch:
        h, z, p = forward(theta, x)
        loss += max(z, 0) - y*z + log1p(exp(-abs(z)))
        dz = (p - y) / len(batch)
        grad[16] += dz
        for j in range(H):
            grad[12+j] += h[j] * dz
            dh = theta[12+j] * dz
            da = dh * (1 - h[j]**2)
            grad[8+j] += da
            for i in range(2):
                grad[i*H+j] += x[i] * da
    return loss / len(batch), grad


def check(theta, batch, eps=1e-5):
    _, analytic = loss_and_grad(theta, batch)
    numeric = []
    for k in range(len(theta)):
        plus, minus = theta.copy(), theta.copy()
        plus[k] += eps
        minus[k] -= eps
        numeric.append((loss_and_grad(plus, batch)[0] -
                        loss_and_grad(minus, batch)[0]) / (2*eps))
    error = max(abs(a-b) for a, b in zip(analytic, numeric))
    print(f"Max absolute gradient error: {error:.3g}")
    assert error < 1e-7, "Check the backward pass"


def train(theta, batch, steps=1000, rate=0.5):
    for step in range(steps):
        loss, grad = loss_and_grad(theta, batch)
        if step % 200 == 0:
            print(f"Step {step:4d}   loss {loss:.6f}")
        # Compute all derivatives before changing any weights.
        theta = [v - rate*g for v, g in zip(theta, grad)]
    print(f"Step {steps:4d}   loss {loss_and_grad(theta, batch)[0]:.6f}")
    return theta


if __name__ == "__main__":
    model = initialize()
    check(model, DATA)
    model = train(model, DATA)
    check(model, DATA)
    for x, y in DATA:
        p = forward(model, x)[2]
        print(f"{x}   target {y}   p {p:.5f}   prediction {int(p >= 0.5)}")
