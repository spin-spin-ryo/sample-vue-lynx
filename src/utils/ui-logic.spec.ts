import { describe, expect, it } from 'vitest'
import {
  addUniqueTag,
  avatarInitials,
  canLogin,
  canPublishArticle,
  canRegister,
  lynxInputValue,
  paginationPageCount,
  removeTag,
  safeImageSource,
} from './ui-logic'

describe('lynx UI domain logic', () => {
  it('reads Lynx input detail values without a DOM event target', () => {
    expect(lynxInputValue({ detail: { value: 'typed' } })).toBe('typed')
    expect(lynxInputValue({})).toBe('')
  })

  it('validates login and registration values and pending state', () => {
    expect(canLogin('user@example.com', 'secret')).toBe(true)
    expect(canLogin(' ', 'secret')).toBe(false)
    expect(canLogin('user@example.com', 'secret', true)).toBe(false)
    expect(canRegister('user', 'user@example.com', '12345678')).toBe(true)
    expect(canRegister('user', 'user@example.com', '1234567')).toBe(false)
  })

  it('validates article fields and manages trimmed unique tags immutably', () => {
    expect(canPublishArticle('Title', 'Description', 'Body')).toBe(true)
    expect(canPublishArticle('Title', ' ', 'Body')).toBe(false)
    expect(canPublishArticle('Title', 'Description', 'Body', true)).toBe(false)
    expect(addUniqueTag(['vue'], ' lynx ')).toEqual(['vue', 'lynx'])
    expect(addUniqueTag(['vue'], 'vue')).toEqual(['vue'])
    expect(addUniqueTag(['vue'], ' ')).toEqual(['vue'])
    expect(removeTag(['vue', 'lynx'], 'vue')).toEqual(['lynx'])
  })

  it('derives pagination and safe avatar fallbacks', () => {
    expect(paginationPageCount(41, 20)).toBe(3)
    expect(paginationPageCount(0, 20)).toBe(0)
    expect(safeImageSource(' https://example.com/a.png ')).toBe('https://example.com/a.png')
    expect(safeImageSource('javascript:alert(1)')).toBe('')
    expect(avatarInitials(' alice ')).toBe('AL')
    expect(avatarInitials(' ')).toBe('?')
  })
})
