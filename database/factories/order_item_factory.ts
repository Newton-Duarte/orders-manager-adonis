import OrderItem from '#models/order_item'
import factory from '@adonisjs/lucid/factories'
import { ProductFactory } from './product_factory.ts'

export const OrderItemFactory = factory
  .define(OrderItem, async ({ faker }) => {
    return {
      quantity: faker.number.int({ min: 1, max: 5 }),
      unitPrice: faker.number.int({ min: 1500, max: 50000 }),
    }
  })
  .relation('product', () => ProductFactory)
  .build()
