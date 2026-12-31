# Makefile  make builds pebble.img, make run starts it, make STAGE=2 run stops early.
CC     = clang
LD     = ld.lld
STAGE  = 4
FLAGS  = --target=i386-none-elf -std=c11 -O2 -Wall -Wextra -ffreestanding \
         -fno-stack-protector -fno-pic -mno-sse -mno-mmx -DSTAGE=$(STAGE)
PARTS  = entry.o kernel.o console.o memory.o traps.o process.o files.o

pebble.img: boot.bin kernel.bin
	cat boot.bin kernel.bin > $@
	dd if=/dev/zero of=$@ bs=1 count=1 seek=1048575 2>/dev/null

kernel.bin: $(PARTS) kernel.ld
	$(LD) -T kernel.ld --oformat binary -o $@ $(PARTS)

%.bin: %.o user.ld
	$(LD) -T user.ld --oformat binary -o $@ $<

boot.bin hello.bin: %.bin: %.asm
	nasm -f bin -o $@ $<

entry.o files.o: %.o: %.asm
	nasm -f elf32 -o $@ $<
files.o: shell.bin primes.bin crash.bin readme.txt

# Recompile everything when STAGE changes, since kernel.c depends on it.
%.o: %.c kernel.h user.h .stage-$(STAGE)
	$(CC) $(FLAGS) -c -o $@ $<
.stage-$(STAGE):
	rm -f .stage-*
	touch $@

run: pebble.img
	qemu-system-i386 -m 32 -drive format=raw,file=pebble.img -serial stdio
hello: hello.bin
	qemu-system-i386 -drive format=raw,file=hello.bin
clean:
	rm -f *.o *.bin pebble.img .stage-*
.PHONY: run hello clean
