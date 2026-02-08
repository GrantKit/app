export const isAllowedEmail = (email) => {
  return email?.endsWith('@policyengine.org')
}

const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
export const DEV_MODE = hostname === 'localhost'
