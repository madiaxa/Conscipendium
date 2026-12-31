/* primes.c  Works without a pause and never offers to stop. */
#include "user.h"

void main(void) {
    int found = 0;
    for (int n = 2; found < 60000; n++) {
        int prime = 1;
        for (int d = 2; d * d <= n; d++) if (n % d == 0) { prime = 0; break; }
        if (prime && ++found % 10000 == 0) {
            say("[prime number "); say_number(found); say(" is "); say_number(n); say("]\n");
        }
    }
}
