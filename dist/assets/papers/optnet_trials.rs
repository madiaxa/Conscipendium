// rustc --edition 2024 -O optnet_trials.rs -o trials
// Exploratory screen: primary mean gain >= 2 points and >= 9 strict wins out
// of 12 against each named baseline. No model selection on study seeds.
// Primary: spread vs local on joint switch, best vs last at 12 distractors,
// combined vs masked linear under stamp reversal. See also stronger controls.
#[allow(dead_code)]
mod network {
    include!("optnet_stream.rs");

    fn record(study: &str, condition: &str, seed: u64, arm: &str, score: f64, rate: f64) {
        println!("{study},{condition},{seed},{arm},{score:.9},{rate:.9}");
    }

    fn spread(seed: u64) {
        let mut r = Rng(seed);
        let fixed = Config {
            mask: true,
            robust: false,
            pull: 0.,
            boost: 0.,
            ..MODEL
        };
        let mut base = Net::default();
        for i in 0..812 {
            let j = if i < 800 { i % 2 } else { 0 };
            let mut p = prepare(&sample(&mut r, j, 3, 0.95, 0.), fixed);
            if i >= 800 {
                p.y = 1. - p.y;
            }
            base.learn(p, &mut History::default(), fixed);
        }
        let cases: Vec<_> = (0..48)
            .map(|_| prepare(&sample(&mut r, 1, 3, 0.95, 0.), fixed))
            .collect();
        for condition in ["both", "only0"] {
            let mut average = 0.;
            for arm in ["spread", "local", "fixed", "double", "matched"] {
                let cfg = match arm {
                    "spread" => Config { boost: 4., ..fixed },
                    "local" => Config {
                        boost: 4.,
                        spread: 0.,
                        ..fixed
                    },
                    "double" => Config {
                        rate: 0.36,
                        ..fixed
                    },
                    "matched" => Config {
                        rate: average,
                        ..fixed
                    },
                    _ => fixed,
                };
                let mut net = base.clone();
                let mut total = 0.;
                let mut rates = 0.;
                for mut p in cases.iter().copied() {
                    if condition == "both" {
                        p.y = 1. - p.y;
                    }
                    total += hit(&net, p);
                    rates += cfg.rate * net.gain(1, cfg);
                    net.learn(p, &mut History::default(), cfg);
                }
                if arm == "spread" {
                    average = rates / 48.;
                }
                record(
                    "spread",
                    condition,
                    seed,
                    arm,
                    total * 100. / 48.,
                    rates / 48.,
                );
            }
        }
    }

    fn writes(seed: u64) {
        let cfg = Config {
            mask: true,
            ..MODEL
        };
        let net = train(seed, cfg);
        for (condition, gap) in [
            ("short", 1),
            ("mid", 12),
            ("long", 64),
            ("over", 12),
            ("dim", 12),
        ] {
            let mut r = Rng(seed + 100_000);
            let mut scores = [0.; 4];
            for i in 0..1000 {
                let mut c = sample(&mut r, i / 500, gap, 0.95, 0.);
                for e in &mut c.stream {
                    if condition == "over" && e.cue == 0.6 && e.slot == 0 {
                        e.cue = 0.95;
                    }
                    if condition == "dim" {
                        e.cue *= 0.5;
                    }
                }
                for (k, mode) in [Write::Best, Write::Last, Write::Blend, Write::Last]
                    .into_iter()
                    .enumerate()
                {
                    if k == 3 {
                        for e in &mut c.stream {
                            if e.cue < 0.8 {
                                e.cue = 0.;
                            }
                        }
                    }
                    scores[k] += hit(&net, prepare(&c, Config { write: mode, ..cfg }));
                }
            }
            for (name, s) in ["best", "last", "blend", "threshold"]
                .into_iter()
                .zip(scores)
            {
                record("writes", condition, seed, name, s / 10., 0.);
            }
        }
    }

    fn integration(seed: u64) {
        for (arm, cfg) in [
            ("combined", MODEL),
            (
                "no_edits",
                Config {
                    flip: false,
                    ..MODEL
                },
            ),
            (
                "masked",
                Config {
                    mask: true,
                    ..MODEL
                },
            ),
            (
                "no_replay",
                Config {
                    replay: false,
                    ..MODEL
                },
            ),
            (
                "one_head",
                Config {
                    shared_only: true,
                    ..MODEL
                },
            ),
            (
                "no_trust",
                Config {
                    robust: false,
                    ..MODEL
                },
            ),
            ("dense", Config { keep: 16, ..MODEL }),
            ("no_pull", Config { pull: 0., ..MODEL }),
            ("fixed", Config { boost: 0., ..MODEL }),
            ("raw", Config { keep: 0, ..MODEL }),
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
        ] {
            let net = train(seed, cfg);
            for (name, agree) in [("reversed", 0.05), ("familiar", 0.95)] {
                let [a, b] = evaluate(&net, seed, cfg, agree);
                record("joint", name, seed, arm, (a + b) / 2., 0.);
                if name == "reversed" {
                    record("joint", "job0", seed, arm, a, 0.);
                    record("joint", "job1", seed, arm, b, 0.);
                }
            }
        }
    }

    pub fn studies() {
        println!("study,condition,seed,arm,accuracy_pct,mean_rate");
        for experiment in [spread, writes, integration] {
            let start = std::time::Instant::now();
            for seed in 1000..1012 {
                experiment(seed);
            }
            eprintln!("{:?}", start.elapsed());
        }
    }
}
fn main() {
    network::studies()
}
