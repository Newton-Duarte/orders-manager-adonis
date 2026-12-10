import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'products'
  protected indexName = 'products_sku_active_unique'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('is_active').notNullable().defaultTo(true)

      this.schema.raw(
        `CREATE UNIQUE INDEX ${this.indexName} ON ${this.tableName} (sku) WHERE is_active = true`
      )
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex([], this.indexName)

      table.dropColumn('is_active')
    })
  }
}
