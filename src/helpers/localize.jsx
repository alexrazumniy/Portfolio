// Повертає текст поточною мовою з об'єкта { ua, en, ru }.
export const localize = (value, language) => {
  if (!value || typeof value === "string") return value;
  const lng = (language || "ua").slice(0, 2);
  return value[lng] ?? value.ua ?? Object.values(value)[0];
};
