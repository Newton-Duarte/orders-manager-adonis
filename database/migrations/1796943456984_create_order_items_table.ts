import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'order_items'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('order_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('orders')
        .onDelete('CASCADE')

      table
        .integer('product_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('products')
        .onDelete('RESTRICT')

      table.integer('quantity').unsigned().notNullable()
      table.integer('unit_price').unsigned().notNullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')

      table.unique(['order_id', 'product_id'])
      table.index(['product_id'])
    })

    this.schema.raw(`
      ALTER TABLE ${this.tableName}
      ADD CONSTRAINT order_items_quantity_check
      CHECK (quantity > 0)
    `)
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
