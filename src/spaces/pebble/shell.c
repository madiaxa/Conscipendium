/* shell.c  An ordinary program that happens to start other programs. */
#include "user.h"

static char line[64];

static void read_line(void) {
    u32 n = 0;
    for (;;) {
        char c = (char)key();
        if (c == '\n') { say("\n"); line[n] = 0; return; }
        if (c == '\b') { if (n) { n--; say("\b \b"); } continue; }
        if (c < ' ' || n == sizeof line - 1) continue;
        line[n++] = c;
        write(&c, 1);
    }
}

static void list(void) {
    char name[16];
    for (int i = 0, size; (size = file_name(i, name)) >= 0; i++) {
        say(name); say("  "); say_number(size); say(" bytes\n");
    }
}

static void show(const char *name) {
    char part[64]; int n, from = 0;
    while ((n = file_read(name, from, part)) > 0) { write(part, (u32)n); from += n; }
    if (n < 0) say("There is no such file.\n");
}

void main(void) {
    say("Type help and press Enter.\n");
    for (;;) {
        say("> ");
        read_line();
        char *second = line;                /* split at the first space */
        while (*second && *second != ' ') second++;
        if (*second) *second++ = 0;

        if (!line[0]) continue;
        if (same(line, "help")) say("ls, cat FILE, or the name of a program. Add & to go on typing.\n");
        else if (same(line, "ls")) list();
        else if (same(line, "cat")) show(second);
        else {
            int alone = same(second, "&"), id = start(line, alone);
            if (id < 0) say("There is no such program.\n");
            else if (!alone) wait(id);
        }
    }
}
