import Product from '#models/product'
import factory from '@adonisjs/lucid/factories'

export const ProductFactory = factory
  .define(Product, async ({ faker }) => {
    return {
      name: faker.commerce.productName(),
      sku: `PRD-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`,
      price: faker.number.int({ min: 1500, max: 50000 }),
      stock: faker.number.int({ min: 5, max: 100 }),
      isActive: true,
    }
  })
  .state('inactive', (product) => {
    product.isActive = false
  })
  .state('negativeStock', (product, { faker }) => {
    product.stock = faker.number.int({ min: -10, max: -1 })
  })
  .build()
