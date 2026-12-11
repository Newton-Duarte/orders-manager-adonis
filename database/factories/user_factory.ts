import User from '#models/user'
import factory from '@adonisjs/lucid/factories'
import { OrderFactory } from './order_factory.ts'

export const UserFactory = factory
  .define(User, async ({ faker }) => {
    return {
      fullName: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: 'password123',
    }
  })
  .relation('orders', () => OrderFactory)
  .build()
