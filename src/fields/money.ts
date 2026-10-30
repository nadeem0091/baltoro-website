import type { NumberField } from 'payload'

/**
 * A money amount stored as an integer in minor units (cents / paisa).
 * The admin shows and accepts normal decimals ("1,250.00") via MoneyInput.
 */
export function moneyField(
  overrides: Partial<Omit<NumberField, 'type'>> & { name: string; currencyPath?: string },
): NumberField {
  const { currencyPath, admin, ...rest } = overrides
  return {
    type: 'number',
    min: 0,
    ...rest,
    validate: (value: unknown) => {
      if (value === null || value === undefined) return true
      return Number.isInteger(value) && (value as number) >= 0
        ? true
        : 'Enter an amount like 1250 or 1250.50'
    },
    admin: {
      ...admin,
      components: {
        Field: {
          path: '@/components/admin/MoneyInput#MoneyInput',
          clientProps: { currencyPath },
        },
      },
    },
  } as NumberField
}
