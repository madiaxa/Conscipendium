"""Shared data loading for the Exploration of Optimizing Neural Networks.
The data files live in the folder named by OPTNET_DATA, or in optnet_data/ in the
working folder. Results go to OPTNET_OUT or the working folder. Run the programs from
a folder of your own, not from src/papers, because the build copies every file there. Fetch them once with: python3 optnet_fetch_data.py"""
import gzip, numpy as np
from pathlib import Path
import os
DATA = Path(os.environ.get('OPTNET_DATA', Path.cwd() / 'optnet_data'))
OUT = Path(os.environ.get('OPTNET_OUT', Path.cwd()))
def mnist():
    import torch
    d = np.load(DATA/'mnist.npz')
    f = lambda x: torch.tensor(x.reshape(len(x), -1), dtype=torch.float32) / 255.
    return f(d['x_train']), torch.tensor(d['y_train']).long(), f(d['x_test']), torch.tensor(d['y_test']).long()
def fashion():
    import torch
    def img(n):
        b = gzip.open(DATA/f'fashion-{n}-images-idx3-ubyte.gz').read()
        return torch.tensor(np.frombuffer(b, np.uint8, offset=16).reshape(-1, 784).copy(), dtype=torch.float32) / 255.
    def lab(n):
        b = gzip.open(DATA/f'fashion-{n}-labels-idx1-ubyte.gz').read()
        return torch.tensor(np.frombuffer(b, np.uint8, offset=8).copy()).long()
    return img('train'), lab('train'), img('t10k'), lab('t10k')
def shakespeare():
    import torch
    t = (DATA/'shake.txt').read_text()
    chars = sorted(set(t)); idx = {c: i for i, c in enumerate(chars)}
    return torch.tensor([idx[c] for c in t]), len(chars)
