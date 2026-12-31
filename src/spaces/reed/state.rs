use core::fmt::{self, Write};

#[derive(PartialEq, Debug)]
pub enum Edit {
    Echo,
    Erase,
    End,
    Ignore,
}

pub struct Line {
    buf: [u8; 80],
    used: usize,
    rejected: bool,
    after_cr: bool,
}

impl Line {
    pub fn new() -> Self {
        Self {
            buf: [0; 80],
            used: 0,
            rejected: false,
            after_cr: false,
        }
    }

    pub fn push(&mut self, b: u8) -> Edit {
        let skip = self.after_cr && b == b'\n';
        self.after_cr = b == b'\r';
        match b {
            _ if skip => Edit::Ignore,
            b'\n' | b'\r' => Edit::End,
            _ if self.rejected => Edit::Ignore,
            8 | 127 if self.used > 0 => {
                self.used -= 1;
                Edit::Erase
            }
            8 | 127 => Edit::Ignore,
            32..=126 if self.used < self.buf.len() => {
                self.buf[self.used] = b;
                self.used += 1;
                Edit::Echo
            }
            _ => {
                self.rejected = true;
                Edit::Ignore
            }
        }
    }

    pub fn finish(&mut self) -> Option<&str> {
        let n = self.used;
        self.used = 0;
        if core::mem::take(&mut self.rejected) {
            return None;
        }
        core::str::from_utf8(&self.buf[..n]).ok()
    }
}

#[derive(Clone, Copy)]
struct File {
    name: [u8; 12],
    body: [u8; 48],
    len: usize,
}

fn key(name: &str) -> Option<[u8; 12]> {
    if name.is_empty() || name.len() > 12 || !name.bytes().all(|b| b.is_ascii_alphanumeric()) {
        return None;
    }
    let mut id = [0; 12];
    id[..name.len()].copy_from_slice(name.as_bytes());
    Some(id)
}

pub struct System {
    files: [Option<File>; 4],
    left: [u32; 3],
    next: usize,
}

impl System {
    pub fn new() -> Self {
        Self {
            files: [None; 4],
            left: [0; 3],
            next: 0,
        }
    }

    pub fn step(&mut self) {
        let i = self.next;
        self.next = (i + 1) % self.left.len();
        self.left[i] = self.left[i].saturating_sub(1);
    }

    fn find(&self, name: [u8; 12]) -> Option<usize> {
        self.files
            .iter()
            .position(|slot| slot.is_some_and(|f| f.name == name))
    }

    fn put(&mut self, name: &str, text: &str) -> &'static str {
        let Some(id) = key(name) else {
            return "bad name";
        };
        if text.len() > 48 || !text.is_ascii() {
            return "bad data";
        }
        let slot = self
            .find(id)
            .or_else(|| self.files.iter().position(Option::is_none));
        let Some(i) = slot else { return "full" };
        let mut file = File {
            name: id,
            body: [0; 48],
            len: text.len(),
        };
        file.body[..file.len].copy_from_slice(text.as_bytes());
        self.files[i] = Some(file);
        "stored"
    }

    pub fn command(&mut self, line: &str, out: &mut impl Write) -> fmt::Result {
        let (verb, arg) = line.split_once(' ').unwrap_or((line, ""));
        match verb {
            "help" => writeln!(
                out,
                "put NAME TEXT | get NAME | rm NAME | ls | run N | jobs | halt"
            ),
            "put" => match arg.split_once(' ') {
                Some((name, text)) => writeln!(out, "{}", self.put(name, text)),
                None => writeln!(out, "need name and text"),
            },
            "get" | "rm" => {
                let Some(i) = key(arg).and_then(|name| self.find(name)) else {
                    return writeln!(out, "missing");
                };
                if verb == "rm" {
                    self.files[i] = None;
                    writeln!(out, "removed")
                } else {
                    let f = self.files[i].as_ref().unwrap();
                    writeln!(out, "{}", core::str::from_utf8(&f.body[..f.len]).unwrap())
                }
            }
            "ls" => {
                for f in self.files.iter().flatten() {
                    let n = f.name.iter().position(|b| *b == 0).unwrap_or(f.name.len());
                    writeln!(
                        out,
                        "{} {}",
                        core::str::from_utf8(&f.name[..n]).unwrap(),
                        f.len
                    )?;
                }
                Ok(())
            }
            "run" => {
                let Ok(n @ 1..) = arg.parse::<u32>() else {
                    return writeln!(out, "bad count");
                };
                if let Some(i) = self.left.iter().position(|n| *n == 0) {
                    self.left[i] = n;
                    writeln!(out, "started {}", i)
                } else {
                    writeln!(out, "busy")
                }
            }
            "jobs" => writeln!(out, "{} {} {}", self.left[0], self.left[1], self.left[2]),
            "" => Ok(()),
            _ => writeln!(out, "unknown"),
        }
    }
}
