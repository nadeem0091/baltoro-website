'use client'

import type { NumberFieldClientComponent } from 'payload'

import { FieldDescription, FieldError, FieldLabel, useField, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

import { parseMajorInput } from '@/domain/money'

const toDisplay = (minor: number | null | undefined) =>
  typeof minor === 'number' ? (minor / 100).toFixed(2) : ''

/** Shows a money amount as "1250.00" while storing integer minor units. */
export const MoneyInput: NumberFieldClientComponent = (props) => {
  const { field, path: pathFromProps, readOnly } = props
  const currencyPath = (props as unknown as { currencyPath?: string }).currencyPath
  const { value, setValue, path, showError } = useField<number | null>({
    path: pathFromProps ?? field.name,
  })
  const currency = useFormFields(([fields]) =>
    currencyPath ? (fields[currencyPath]?.value as string | undefined) : undefined,
  )
  const [text, setText] = useState(toDisplay(value))
  const [invalid, setInvalid] = useState(false)

  // Keep the text in sync if the value changes elsewhere (e.g. duplicate stone)
  const [syncedValue, setSyncedValue] = useState(value)
  if (value !== syncedValue) {
    setSyncedValue(value)
    if (parseMajorInput(text) !== value) setText(toDisplay(value))
  }

  return (
    <div className={`field-type number${showError || invalid ? ' error' : ''}`} style={{ flex: 1 }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="field-type__wrap" style={{ position: 'relative' }}>
        <FieldError path={path} showError={showError} />
        <input
          id={`field-${path.replace(/\./g, '__')}`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          disabled={readOnly}
          placeholder="0.00"
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            const next = e.target.value
            setText(next)
            if (next.trim() === '') {
              setInvalid(false)
              setValue(null)
              return
            }
            const minor = parseMajorInput(next)
            setInvalid(minor === null)
            if (minor !== null) setValue(minor)
          }}
          style={{ paddingInlineEnd: currency ? '3.5rem' : undefined }}
        />
        {currency ? (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              insetInlineEnd: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              opacity: 0.6,
              fontSize: '0.85em',
              letterSpacing: '0.08em',
            }}
          >
            {currency}
          </span>
        ) : null}
      </div>
      {invalid ? (
        <p style={{ color: 'var(--theme-error-500)', marginTop: 4 }}>
          Use numbers only, e.g. 1250 or 1250.50
        </p>
      ) : null}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
