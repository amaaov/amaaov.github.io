export function linkedHoldingInputs(search, fieldNames) {
  const parameters = new URLSearchParams(search);
  if (parameters.get("fromVideo") !== "1") return undefined;
  const fields = new Set(fieldNames);
  return Object.fromEntries([...parameters].filter(([key, value]) => fields.has(key) && value.length <= 160));
}
