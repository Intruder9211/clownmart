export const price = (n: unknown) => `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const off = (mrp: unknown, p: unknown) => (Number(mrp) > Number(p) ? Math.round((1 - Number(p) / Number(mrp)) * 100) : 0);
