#![no_std]
#![no_main]

mod state;
mod uart;
use core::{
    arch::{asm, global_asm},
    fmt::Write,
    panic::PanicInfo,
};
use state::{Edit, Line, System};
use uart::Console;

global_asm!(include_str!("enter.S"), options(att_syntax));

fn park() -> ! {
    loop {
        // SAFETY: This processor is in ring zero. No continuation needs interrupts.
        unsafe { asm!("cli", "hlt") }
    }
}

#[panic_handler]
fn panic(_: &PanicInfo) -> ! {
    let _ = writeln!(Console::open(), "PANIC");
    park()
}

// SAFETY: enter.S calls the unique symbol run once with the C stack alignment.
#[unsafe(no_mangle)]
pub extern "C" fn run() -> ! {
    let mut io = Console::open();
    let mut system = System::new();
    let mut line = Line::new();
    let _ = write!(io, "Reed ready\n> ");
    loop {
        system.step();
        let Some(b) = io.poll() else { continue };
        match line.push(b) {
            Edit::Echo => io.byte(b),
            Edit::Erase => {
                let _ = write!(io, "\x08 \x08");
            }
            Edit::End => {
                let _ = writeln!(io);
                if let Some(text) = line.finish() {
                    if text == "halt" {
                        let _ = writeln!(io, "parked");
                        park()
                    }
                    let _ = system.command(text, &mut io);
                } else {
                    let _ = writeln!(io, "line rejected");
                }
                let _ = write!(io, "> ");
            }
            Edit::Ignore => {}
        }
    }
}
