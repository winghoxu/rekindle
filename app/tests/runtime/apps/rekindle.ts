// The full app keeps inference disabled until release acceptance. Routing still checks the real access database.
import { beforeAll, expect, it } from 'vitest'
import { call, type AppTests } from '../context.ts'
import { resetToSeed } from '../setup.ts'

export const rekindle: AppTests = context => {
  beforeAll(async () => { await resetToSeed(context().runtime.env.DB) })
  it('allows an admin to reach the disabled service, and refuses callers without album access', async () => {
    expect(await context().runtime.env.DB.prepare("SELECT role_id FROM wong_access_member_roles WHERE email = 'fay@example.invalid'").first()).toEqual({ role_id: 'admin' })
    for (const route of ['transcribe', 'translate']) {
      const path = `/apps/rekindle/api/${route}`
      const response = await call(context(), path, { token: context().signed.fay, body: { text: '你好', revision: 0 } })
      expect(response.status).toBe(503)
      expect(response.headers.get('Cache-Control')).toBe('no-store')
      expect(await response.text()).toContain('Voice processing is unavailable')
      expect((await call(context(), path, { token: context().signed.eli, body: {} })).status).toBe(403)
      expect((await call(context(), path, { body: {} })).status).toBe(401)
    }
  })
}
