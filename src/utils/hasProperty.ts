import isNonEmptyString from "./isNonEmptyString";

type HasPropertiesReturnType = {
  get: boolean;
  notEmpty: () => boolean;
  notEmptyStrings: () => boolean;
};

export default function hasProperties<
  T extends Record<string, unknown>,
  K extends keyof T,
>(obj: T, expectedProperties: K[]): HasPropertiesReturnType {
  if (!obj) {
    return {
      get: false,
      notEmpty: () => false,
      notEmptyStrings: () => false,
    };
  }

  const hasAllExpectedProperties = expectedProperties.every((property) =>
    Object.hasOwn(obj, property),
  );

  return {
    get: hasAllExpectedProperties,
    notEmpty: () => {
      if (!hasAllExpectedProperties) return false;

      return expectedProperties.every((property) => {
        const value = obj[property];

        return (
          value != null &&
          (typeof value !== "string" || value.trim().length > 0)
        );
      });
    },
    notEmptyStrings: () => {
      if (!hasAllExpectedProperties) return false;

      return expectedProperties.every((property) =>
        isNonEmptyString(obj[property]),
      );
    },
  };
}
