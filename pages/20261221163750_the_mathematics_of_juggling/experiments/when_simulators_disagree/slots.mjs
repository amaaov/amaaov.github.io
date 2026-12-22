export function slots({period, rows}) {
  return Array.from({length:period}, (_, beat) => {
    const throws = rows.filter(row => row[1] === beat).map(row => row[2] + (row[5] ? "H" : ""));
    if (throws.length === 0) return "0";
    return throws.length > 1 ? "[" + throws.join("") + "]" : throws[0];
  });
}
