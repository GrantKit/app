import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock clipboard API
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
    readText: vi.fn().mockResolvedValue(''),
  },
  writable: true,
  configurable: true,
})

// Mock auth utils to disable DEV_MODE in tests
vi.mock('../utils/auth', () => ({
  DEV_MODE: false,
  isAllowedEmail: (email) => email?.endsWith('@policyengine.org'),
}))

// Mock Supabase client
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } }
      })),
      signInWithOAuth: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => ({ data: [], error: null })),
        eq: vi.fn(() => ({
          single: vi.fn(() => ({ data: null, error: null })),
        })),
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => ({ data: null, error: null })),
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => ({ data: null, error: null })),
          })),
        })),
      })),
      delete: vi.fn(() => ({
        eq: vi.fn(() => ({ error: null })),
      })),
    })),
  },
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
  getGrants: vi.fn(() => Promise.resolve({ data: [], error: null })),
  getActiveGrants: vi.fn(() => Promise.resolve({ data: [], error: null })),
  getArchivedGrants: vi.fn(() => Promise.resolve({ data: [], error: null })),
  getGrant: vi.fn(() => Promise.resolve({ data: null, error: null })),
  createGrant: vi.fn(() => Promise.resolve({ data: null, error: null })),
  updateGrant: vi.fn(() => Promise.resolve({ data: null, error: null })),
  deleteGrant: vi.fn(() => Promise.resolve({ error: null })),
  getResponses: vi.fn(() => Promise.resolve({ data: [], error: null })),
  updateResponse: vi.fn(() => Promise.resolve({ data: null, error: null })),
  createResponse: vi.fn(() => Promise.resolve({ data: null, error: null })),
  archiveGrant: vi.fn(() => Promise.resolve({ error: null })),
  restoreGrant: vi.fn(() => Promise.resolve({ error: null })),
  getInternalDocuments: vi.fn(() => Promise.resolve({ data: [], error: null })),
  createInternalDocument: vi.fn(() => Promise.resolve({ data: null, error: null })),
  updateInternalDocument: vi.fn(() => Promise.resolve({ data: null, error: null })),
  deleteInternalDocument: vi.fn(() => Promise.resolve({ error: null })),
  generateShareToken: vi.fn(() => Promise.resolve({ token: null, error: null })),
  getGrantByShareToken: vi.fn(() => Promise.resolve({ data: null, error: null })),
  completeDeviceAuth: vi.fn(() => Promise.resolve({ data: null, error: null })),
  getBudget: vi.fn(() => Promise.resolve({ data: null, error: null })),
  updateBudget: vi.fn(() => Promise.resolve({ error: null })),
  getGrantPermissions: vi.fn(() => Promise.resolve({ data: [], error: null })),
  addPermission: vi.fn(() => Promise.resolve({ data: null, error: null })),
  removePermission: vi.fn(() => Promise.resolve({ error: null })),
  updatePermissionRole: vi.fn(() => Promise.resolve({ error: null })),
  getBibliography: vi.fn(() => Promise.resolve({ data: [], error: null })),
  checkGrantAccess: vi.fn(() => Promise.resolve({ hasAccess: false, role: null })),
}))
