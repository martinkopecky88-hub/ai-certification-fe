import * as matchers from '@testing-library/jest-dom/matchers'

// @ts-expect-error - global expect from vitest/globals
expect.extend(matchers)
