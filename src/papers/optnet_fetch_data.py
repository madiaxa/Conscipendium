"""Download the data for the Exploration of Optimizing Neural Networks and check it.
Saves into OPTNET_DATA or optnet_data/ in the working folder. About 43 MB."""
import hashlib, os, urllib.request
from pathlib import Path
DATA = Path(os.environ.get('OPTNET_DATA', Path.cwd() / 'optnet_data')); DATA.mkdir(exist_ok=True)
g = 'https://storage.googleapis.com/tensorflow/tf-keras-datasets/'
files = {'mnist.npz': (g+'mnist.npz', '731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1'),
 'shake.txt': ('https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt', '86c4e6aa9db7c042ec79f339dcb96d42b0075e16b8fc2e86bf0ca57e2dc565ed'),
 'fashion-train-images-idx3-ubyte.gz': (g+'train-images-idx3-ubyte.gz', '3aede38d61863908ad78613f6a32ed271626dd12800ba2636569512369268a84'),
 'fashion-train-labels-idx1-ubyte.gz': (g+'train-labels-idx1-ubyte.gz', 'a04f17134ac03560a47e3764e11b92fc97de4d1bfaf8ba1a3aa29af54cc90845'),
 'fashion-t10k-images-idx3-ubyte.gz': (g+'t10k-images-idx3-ubyte.gz', '346e55b948d973a97e58d2351dde16a484bd415d4595297633bb08f03db6a073'),
 'fashion-t10k-labels-idx1-ubyte.gz': (g+'t10k-labels-idx1-ubyte.gz', '67da17c76eaffca5446c3361aaab5c3cd6d1c2608764d35dfb1850b086bf8dd5')}
for name, (url, sha) in files.items():
    p = DATA/name
    if not p.exists(): urllib.request.urlretrieve(url, p)
    assert hashlib.sha256(p.read_bytes()).hexdigest() == sha, name
    print('ok', name)
