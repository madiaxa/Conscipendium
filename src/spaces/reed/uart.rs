use core::arch::asm;
use core::fmt;

const BASE: u16 = 0x3f8;
pub struct Console;

fn send(offset: u16, value: u8) {
    // SAFETY: Reed owns COM1 on this virtual PC. Only this driver uses these ports.
    unsafe { asm!("out dx, al", in("dx") BASE + offset, in("al") value) }
}

fn receive(offset: u16) -> u8 {
    let value: u8;
    // SAFETY: All callers select COM1 registers with defined byte reads.
    unsafe { asm!("in al, dx", in("dx") BASE + offset, out("al") value) }
    value
}

impl Console {
    pub fn open() -> Self {
        send(3, 3);
        send(1, 0);
        send(3, 0x80);
        send(0, 1);
        send(1, 0);
        send(3, 3);
        send(2, 7);
        send(4, 3);
        Self
    }

    pub fn poll(&self) -> Option<u8> {
        if receive(5) & 1 != 0 {
            Some(receive(0))
        } else {
            None
        }
    }

    pub fn byte(&self, b: u8) {
        while receive(5) & 0x20 == 0 {
            core::hint::spin_loop();
        }
        send(0, b);
    }
}

impl fmt::Write for Console {
    fn write_str(&mut self, s: &str) -> fmt::Result {
        for b in s.bytes() {
            if b == b'\n' {
                self.byte(b'\r');
            }
            self.byte(b);
        }
        Ok(())
    }
}
