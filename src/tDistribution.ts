/**
 * How much of the t distribution lies between -t and t, from 0 to 1. This is
 * the standard formula for whole numbers of degrees of freedom (Abramowitz and
 * Stegun, 26.7.3 and 26.7.4), which adds up a series of shrinking terms.
 */
function shareWithin(t: number, df: number): number {
    const angle = Math.atan(t / Math.sqrt(df));
    const cos = Math.cos(angle);
    const isOdd = df % 2 === 1;

    let term = isOdd ? cos : 1;
    let sum = df === 1 ? 0 : term;
    for (let k = isOdd ? 3 : 2; k <= df - 2; k += 2) {
        term *= ((k - 1) / k) * cos * cos;
        sum += term;
    }

    const share = Math.sin(angle) * sum;
    return isOdd ? (2 / Math.PI) * (angle + share) : share;
}

/**
 * How many standard errors to go either side of an estimate for a 95%
 * interval. It is close to 2 for most models, and larger when there are few rows.
 */
export function tCritical(df: number): number {
    // Past this point the answer barely changes, so there's no need to add up more terms.
    const used = Math.min(df, 10_000);

    // Halve the range again and again until it closes in on the answer.
    let low = 0;
    let high = 20;
    for (let i = 0; i < 50; i++) {
        const middle = (low + high) / 2;
        if (shareWithin(middle, used) < 0.95) low = middle;
        else high = middle;
    }
    return high;
}
