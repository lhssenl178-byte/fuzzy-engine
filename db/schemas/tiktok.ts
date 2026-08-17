import { index, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core'

export const tiktokConnections = pgTable(
  'tiktok_connections',
  {
    id: varchar('id', { length: 64 }).primaryKey().default('default'),
    // Developer app credentials (never logged).
    clientKey: text('client_key').notNull(),
    clientSecret: text('client_secret').notNull(),
    // OAuth tokens granted after the user authorizes the app.
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    openId: text('open_id'),
    scopes: text('scopes'),
    // TikTok display handle (e.g. @lmkhizeni2) shown in the dashboard.
    handle: text('handle'),
    // True once a valid access token has been stored.
    connected: text('connected')
      .notNull()
      .default('false'),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    connectedIdx: index('tiktok_connected_idx').on(table.connected),
  })
)
