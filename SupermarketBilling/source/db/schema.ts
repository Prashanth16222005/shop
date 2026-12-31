import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const counters=sqliteTable("counters",{
 owner:text("owner").primaryKey(), rev:integer("rev").notNull(), data:text("data").notNull()
});
export const ledger=sqliteTable("ledger",{
 id:text("id").primaryKey(),owner:text("owner").notNull(),seq:integer("seq").notNull(), day:text("day").notNull(),
 customer:text("customer").notNull(),kind:text("kind").notNull(),data:text("data").notNull(),sms:text("sms").notNull()
},t=>[index("by_day").on(t.owner,t.day,t.seq),index("by_customer").on(t.owner,t.customer,t.seq),index("sequence").on(t.owner,t.seq)]);

// A short-lived random link grants access to one redacted sale only.
export const receiptLinks = sqliteTable('receipt_links', {
  digest: text('digest').primaryKey(),
  sale: text('sale').notNull(),
  expires: integer('expires').notNull(),
}, table => [index('receipt_expiry').on(table.expires)])
