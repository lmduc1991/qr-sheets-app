// A zero length is information, not a missing value.
export function harvestShootError(count, shoot1, shoot2) {
  const hasValue = value => String(value ?? "").trim() !== "";
  if (!hasValue(count)) return "";
  if (Number(count) === 2 && (!hasValue(shoot1) || !hasValue(shoot2))) {
    return "Number of shoots is 2. Enter information for both Shoot 1 and Shoot 2 before saving.";
  }
  if (Number(count) === 1 && hasValue(shoot1) && hasValue(shoot2)) {
    return "Number of shoots is 1. Only one shoot length may have information. Clear the extra shoot before saving.";
  }
  return "";
}
