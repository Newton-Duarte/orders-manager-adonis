import Order, { OrderStatus } from '#models/order'
import factory from '@adonisjs/lucid/factories'
import { OrderItemFactory } from './order_item_factory.ts'
import { UserFactory } from './user_factory.ts'

export const OrderFactory = factory
  .define(Order, async ({ faker }) => {
    return {
      status: faker.helpers.arrayElement(Object.values(OrderStatus)),
      total: 0,
    }
  })
  .relation('user', () => UserFactory)
  .relation('items', () => OrderItemFactory)
  .build()
