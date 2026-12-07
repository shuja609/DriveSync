import { describe, test, expect } from 'vitest';
import { getRelativeTime, formatDate } from './dateUtils';

describe('getRelativeTime', () => {
    const ago = (seconds) => new Date(Date.now() - seconds * 1000);

    test('recent times', () => {
        expect(getRelativeTime(ago(5))).toBe('just now');
        expect(getRelativeTime(ago(5 * 60))).toBe('5 minutes ago');
        expect(getRelativeTime(ago(3 * 3600))).toBe('3 hours ago');
        expect(getRelativeTime(ago(2 * 86400))).toBe('2 days ago');
    });

    test('falls back to a formatted date after a week', () => {
        const old = ago(30 * 86400);
        expect(getRelativeTime(old)).toBe(formatDate(old));
    });
});
