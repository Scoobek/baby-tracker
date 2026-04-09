export function toDateString(date: Date): string {
    return date.toISOString().split('T')[0];
}

export function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export function formatDayHeader(date: Date): string {
    return date.toLocaleDateString('pl-PL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
}
