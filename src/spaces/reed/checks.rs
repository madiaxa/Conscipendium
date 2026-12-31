mod state;
use state::{Edit, Line, System};

fn ask(s: &mut System, text: &str) -> String {
    let mut out = String::new();
    s.command(text, &mut out).unwrap();
    out
}

#[test]
fn overwrite_and_reuse() {
    let mut s = System::new();
    for cmd in ["put a long", "put b 2", "put c 3", "put d 4"] {
        assert_eq!(ask(&mut s, cmd), "stored\n");
    }
    assert_eq!(ask(&mut s, "put e 5"), "full\n");
    assert_eq!(ask(&mut s, "put a x"), "stored\n");
    assert_eq!(ask(&mut s, "put a bad"), "stored\n");
    assert_eq!(
        ask(&mut s, &format!("put a {}", "z".repeat(49))),
        "bad data\n"
    );
    assert_eq!(ask(&mut s, "get a"), "bad\n");
    assert_eq!(ask(&mut s, "rm b"), "removed\n");
    assert_eq!(ask(&mut s, "put e new"), "stored\n");
    assert_eq!(ask(&mut s, "ls"), "a 3\ne 3\nc 1\nd 1\n");
}

#[test]
fn rotation() {
    let mut s = System::new();
    for n in ["run 2", "run 1", "run 3"] {
        ask(&mut s, n);
    }
    assert_eq!(ask(&mut s, "run 7"), "busy\n");
    for expected in ["1 1 3", "1 0 3", "1 0 2", "0 0 2", "0 0 2", "0 0 1"] {
        s.step();
        assert_eq!(ask(&mut s, "jobs").trim(), expected);
    }
}

#[test]
fn line_discipline() {
    let mut l = Line::new();
    for _ in 0..80 {
        assert_eq!(l.push(b'a'), Edit::Echo);
    }
    assert_eq!(l.push(b'b'), Edit::Ignore);
    assert_eq!(l.push(8), Edit::Ignore);
    assert_eq!(l.push(13), Edit::End);
    assert_eq!(l.finish(), None);
    assert_eq!(l.push(10), Edit::Ignore);
    for b in b"ok!\x7f" {
        l.push(*b);
    }
    assert_eq!(l.push(10), Edit::End);
    assert_eq!(l.finish(), Some("ok"));
}
