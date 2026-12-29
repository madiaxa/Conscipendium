// part: Types and repeatable samples
type Reading = [f64; 3];
type Code = [f64; 20];

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1);
        (self.0 >> 32) as f64 / 4294967296.0
    }
    fn draw(&mut self) -> Reading {
        std::array::from_fn(|_| 2.0 * self.next() - 1.0)
    }
}

#[derive(Clone, Copy)]
struct Event {
    slot: usize,
    cue: f64,
    x: Reading,
}

struct Case {
    stream: Vec<Event>,
    job: usize,
    stamp: f64,
    label: f64,
}

fn sample(r: &mut Rng, job: usize, gap: usize, agree: f64, noise: f64) -> Case {
    let a = r.draw();
    let b = r.draw();
    let [x, y, z] = std::array::from_fn(|i| a[i] - b[i]);
    let score = if job == 0 { x + y - z } else { x - y + z };
    let truth = if score > 0.0 { 1.0 } else { 0.0 };
    let stamp = (2.0 * truth - 1.0) * if r.next() < agree { 1.0 } else { -1.0 };
    let label = if r.next() < noise { 1.0 - truth } else { truth };
    let mut stream = Vec::new();
    for (slot, value) in [a, b].into_iter().enumerate() {
        let start = stream.len();
        stream.push(Event {
            slot,
            cue: 0.9,
            x: value,
        });
        for j in 0..gap {
            stream.push(Event {
                slot,
                cue: if j == 0 { 0.6 } else { 0.2 },
                x: r.draw(),
            });
        }
        let index = (r.next() * (gap + 1) as f64) as usize;
        stream.swap(start, start + index);
    }
    Case {
        stream,
        job,
        stamp,
        label,
    }
}

// part: Recurrent memory
#[derive(Clone, Copy)]
enum Write {
    Best,
    Last,
    Blend,
}

fn remember(events: &[Event], mode: Write) -> Reading {
    let mut cells = [[0.0; 3]; 2];
    let mut best = [0.0; 2];
    for &Event { slot, cue, x } in events {
        let mix = match mode {
            Write::Best => {
                if cue > best[slot] {
                    1.0
                } else {
                    0.0
                }
            }
            Write::Last => {
                if cue >= 0.5 {
                    1.0
                } else {
                    0.0
                }
            }
            Write::Blend => cue,
        };
        best[slot] = f64::max(best[slot], cue);
        for (v, new) in cells[slot].iter_mut().zip(x) {
            *v += mix * (new - *v);
        }
    }
    std::array::from_fn(|i| cells[0][i] - cells[1][i])
}

// part: Frozen features
fn encode(diff: Reading, stamp: f64, keep: usize) -> Code {
    let [x, y, z] = diff;
    let raw = [x, y, z, stamp];
    let mut h = [0.0; 20];
    h[..4].copy_from_slice(&raw);
    for i in 0..16 {
        let a = raw[i % 4];
        let b = raw[(i + 1) % 4];
        let u = if i & 4 == 0 { a } else { -a };
        let v = if i & 8 == 0 { b } else { -b };
        h[i + 4] = (u + v).max(0.0);
    }
    let mut order: [usize; 16] = std::array::from_fn(|i| i + 4);
    order.sort_by(|&a, &b| h[b].total_cmp(&h[a]));
    for &i in order.iter().skip(keep) {
        h[i] = 0.0;
    }
    let length = h.iter().map(|x| x * x).sum::<f64>().sqrt().max(1e-12);
    h.map(|v| v / length)
}

#[derive(Clone, Copy)]
struct Pair {
    codes: [Code; 2],
    job: usize,
    y: f64,
}

fn prepare(c: &Case, cfg: Config) -> Pair {
    let d = remember(&c.stream, cfg.write);
    let s = if cfg.mask { 0.0 } else { c.stamp };
    let other = if cfg.flip { -s } else { s };
    Pair {
        codes: [encode(d, s, cfg.keep), encode(d, other, cfg.keep)],
        job: c.job,
        y: c.label,
    }
}

// part: Settings and prediction
#[derive(Clone, Copy)]
struct Config {
    write: Write,
    keep: usize,
    flip: bool,
    mask: bool,
    robust: bool,
    replay: bool,
    pull: f64,
    rate: f64,
    spread: f64,
    boost: f64,
    shared_only: bool,
}

const MODEL: Config = Config {
    write: Write::Best,
    keep: 6,
    flip: true,
    mask: false,
    robust: true,
    replay: true,
    pull: 0.002,
    rate: 0.18,
    spread: 0.5,
    boost: 4.0,
    shared_only: false,
};

#[derive(Clone, Default)]
struct Net {
    w: [Code; 3],
    slow: [Code; 3],
    signal: [f64; 2],
}

fn sigmoid(a: f64) -> f64 {
    let e = (-a.abs()).exp();
    if a >= 0.0 {
        1.0 / (1.0 + e)
    } else {
        e / (1.0 + e)
    }
}

impl Net {
    fn logit(&self, h: Code, job: usize) -> f64 {
        (0..20)
            .map(|i| h[i] * (self.w[2][i] + self.w[job][i]))
            .sum()
    }
    fn gain(&self, job: usize, cfg: Config) -> f64 {
        let m = (1.0 - cfg.spread) * self.signal[job] + cfg.spread * self.signal[1 - job];
        1.0 + cfg.boost * (m - 0.35).max(0.0)
    }
}

// part: Loss and reliability
#[derive(Clone, Copy, Default)]
struct History {
    mean: f64,
    var: f64,
    seen: usize,
}

impl History {
    fn observe(&mut self, loss: f64) -> f64 {
        let delta = loss - self.mean;
        self.mean += 0.3 * delta;
        self.var = 0.7 * (self.var + 0.3 * delta * delta);
        self.seen += 1;
        if self.seen <= 2 {
            1.0
        } else {
            sigmoid(3.0 - self.mean / (self.var.sqrt() + 0.1))
        }
    }
}

fn gradient(net: &Net, p: Pair) -> (Code, f64, f64) {
    let mut grad = [0.0; 20];
    let mut loss = 0.0;
    let mut error = 0.0;
    for h in p.codes {
        let a = net.logit(h, p.job);
        loss += 0.5 * (a.max(0.0) - p.y * a + (-a.abs()).exp().ln_1p());
        let d = sigmoid(a) - p.y;
        error += 0.5 * d.abs();
        for (g, v) in grad.iter_mut().zip(h) {
            *g += 0.5 * d * v;
        }
    }
    (grad, loss, error)
}

// part: Modulated learning
impl Net {
    fn learn(&mut self, p: Pair, history: &mut History, cfg: Config) -> f64 {
        let j = p.job;
        let rate = cfg.rate * self.gain(j, cfg);
        let (grad, loss, error) = gradient(self, p);
        let trust = if cfg.robust {
            history.observe(loss)
        } else {
            1.0
        };
        for row in [j, 2] {
            if row == j && cfg.shared_only {
                continue;
            }
            let scale = if row == 2 { 0.4 } else { 1.0 };
            for (i, g) in grad.iter().enumerate() {
                let fast = &mut self.w[row][i];
                let slow = &mut self.slow[row][i];
                *fast -= rate * scale * trust * g;
                let gap = *slow - *fast;
                *fast += cfg.pull * gap;
                *slow -= 0.0002 * gap;
            }
        }
        self.signal[j] += 0.2 * (error - self.signal[j]);
        loss
    }
}

// part: A bounded replay store
#[derive(Clone, Copy)]
struct Item {
    pair: Pair,
    history: History,
}

fn train(seed: u64, cfg: Config) -> Net {
    let mut r = Rng(seed);
    let mut net = Net::default();
    let mut store: Vec<Item> = Vec::new();
    for job in 0..2 {
        let mut data: Vec<Item> = (0..160)
            .map(|_| Item {
                pair: prepare(&sample(&mut r, job, 3, 0.95, 0.15), cfg),
                history: History::default(),
            })
            .collect();
        for epoch in 0..8 {
            for (i, item) in data.iter_mut().enumerate() {
                net.learn(item.pair, &mut item.history, cfg);
                if !store.is_empty() && i % 4 == 0 {
                    if cfg.replay {
                        let index = (i / 4 + epoch * 40) % store.len();
                        let old = &mut store[index];
                        net.learn(old.pair, &mut old.history, cfg);
                    } else {
                        net.learn(item.pair, &mut item.history, cfg);
                    }
                }
            }
        }
        if job == 0 {
            store.extend(data.into_iter().take(32));
        }
    }
    net
}

// part: Test a frozen model
fn hit(net: &Net, p: Pair) -> f64 {
    let margin = net.logit(p.codes[0], p.job) * (2.0 * p.y - 1.0);
    if margin > 0.0 {
        1.0
    } else if margin < 0.0 {
        0.0
    } else {
        0.5
    }
}

fn evaluate(net: &Net, seed: u64, cfg: Config, agree: f64) -> [f64; 2] {
    let mut r = Rng(seed + 100_000);
    std::array::from_fn(|job| {
        let mut total = 0.0;
        for _ in 0..500 {
            let c = sample(&mut r, job, 12, agree, 0.0);
            total += hit(net, prepare(&c, cfg));
        }
        total / 5.0
    })
}

fn main() {
    let seed = std::env::args()
        .nth(1)
        .map_or(42, |s| s.parse::<u64>().expect("integer seed"));
    assert!(seed <= u64::MAX - 100_000, "seed too large");
    for (name, cfg) in [
        ("combined", MODEL),
        (
            "linear",
            Config {
                mask: true,
                keep: 0,
                robust: false,
                pull: 0.,
                boost: 0.,
                replay: false,
                ..MODEL
            },
        ),
        (
            "no edits",
            Config {
                flip: false,
                ..MODEL
            },
        ),
        (
            "no replay",
            Config {
                replay: false,
                ..MODEL
            },
        ),
        (
            "one head",
            Config {
                shared_only: true,
                ..MODEL
            },
        ),
        (
            "last cue",
            Config {
                write: Write::Last,
                ..MODEL
            },
        ),
        (
            "blend",
            Config {
                write: Write::Blend,
                ..MODEL
            },
        ),
        (
            "mask stamp",
            Config {
                mask: true,
                ..MODEL
            },
        ),
    ] {
        let net = train(seed, cfg);
        let [a, b] = evaluate(&net, seed, cfg, 0.05);
        let [u, v] = evaluate(&net, seed, cfg, 0.95);
        println!("{name:12} reversed {a:5.1} {b:5.1}   familiar {u:5.1} {v:5.1}");
    }
}

// part: Tests for invariants and gradients
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn memory_resets_and_ignores_weaker_writes() {
        let e = Event {
            slot: 0,
            cue: 0.9,
            x: [1.0, 2.0, 3.0],
        };
        let f = Event {
            slot: 0,
            cue: 0.6,
            x: [0.0; 3],
        };
        assert_eq!(remember(&[e, f], Write::Best), e.x);
        assert_eq!(remember(&[f, e], Write::Best), e.x);
        assert_eq!(remember(&[], Write::Best), [0.0; 3]);
        assert_eq!(remember(&[e, f], Write::Last), f.x);
    }

    #[test]
    fn normalized_and_sparse() {
        let h = encode([0.4, 0.7, -1.1], 1.0, 6);
        assert_eq!(h[4..].iter().filter(|&&v| v > 0.0).count(), 6);
        assert!((h.iter().map(|v| v * v).sum::<f64>() - 1.0).abs() < 1e-12);
        assert_eq!(encode([0.0; 3], 0.0, 6), [0.0; 20]);
    }

    #[test]
    fn check_every_partial() {
        let p = prepare(&sample(&mut Rng(5), 0, 3, 0.95, 0.0), MODEL);
        let mut net = Net::default();
        net.w[0][2] = 0.7;
        let g = gradient(&net, p).0;
        let eps = 1e-5;
        for row in 0..3 {
            for (i, &v) in g.iter().enumerate() {
                let mut plus = net.clone();
                let mut minus = net.clone();
                plus.w[row][i] += eps;
                minus.w[row][i] -= eps;
                let numeric = (gradient(&plus, p).1 - gradient(&minus, p).1) / (2.0 * eps);
                let expected = if row == 1 { 0.0 } else { v };
                assert!((numeric - expected).abs() < 1e-8);
            }
        }
    }

    #[test]
    fn sharing_changes_gain_without_writing_idle_weights() {
        let mut net = Net::default();
        net.signal = [1.0, 0.0];
        assert!((net.gain(1, MODEL) - 1.6).abs() < 1e-12);
        assert_eq!(
            net.gain(
                1,
                Config {
                    spread: 0.0,
                    ..MODEL
                }
            ),
            1.0
        );
        let p = prepare(&sample(&mut Rng(2), 0, 3, 0.95, 0.0), MODEL);
        net.learn(p, &mut History::default(), MODEL);
        assert_eq!(net.w[1], [0.0; 20]);
        assert_ne!(net.w[2], [0.0; 20]);
    }

    #[test]
    fn finite_loss_and_repeatable_training() {
        let mut net = Net::default();
        let p = prepare(&sample(&mut Rng(7), 0, 3, 0.95, 0.0), MODEL);
        net.w[0][0] = 1e6;
        assert!(gradient(&net, p).1.is_finite());
        assert_eq!(train(8, MODEL).w, train(8, MODEL).w);
    }
}
