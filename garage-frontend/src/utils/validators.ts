export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isTenDigitPhone = (value: string) => /^[0-9]{10}$/.test(value);

export const required = (value: string, label: string) => (value.trim() ? '' : `${label} is required`);
