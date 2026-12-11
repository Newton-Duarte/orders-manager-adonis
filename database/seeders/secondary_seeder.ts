import { ProductFactory } from '#database/factories/product_factory'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await ProductFactory.merge({
      sku: 'AG001',
      name: 'Água mineral 20L',
      price: 1200,
      stock: 150,
    }).create()

    await ProductFactory.merge({
      sku: 'AG002',
      name: 'Água mineral 10L',
      price: 800,
      stock: 80,
    }).create()

    await ProductFactory.merge({
      sku: 'AG003',
      name: 'Água mineral 500ml',
      price: 150,
      stock: 240,
    }).create()

    await ProductFactory.merge({
      sku: 'AG004',
      name: 'Água mineral 1,5L',
      price: 300,
      stock: 120,
    }).create()

    await ProductFactory.merge({
      sku: 'AG005',
      name: 'Água mineral 5L',
      price: 500,
      stock: 0,
    }).create()
  }
}
