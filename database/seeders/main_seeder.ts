import { OrderFactory } from '#database/factories/order_factory'
import { OrderItemFactory } from '#database/factories/order_item_factory'
import { ProductFactory } from '#database/factories/product_factory'
import { UserFactory } from '#database/factories/user_factory'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    const admin = await UserFactory.merge({
      fullName: 'Admin Newton',
      email: 'newton@admin.com',
      password: 'password123',
    }).create()

    const users = [admin, ...(await UserFactory.createMany(4))]

    const activeProducts = await ProductFactory.createMany(15)
    await ProductFactory.apply('inactive').createMany(3)
    await ProductFactory.apply('negativeStock').createMany(2)

    for (let i = 0; i < 10; i++) {
      const user = users[i % users.length]
      const order = await OrderFactory.merge({
        userId: user.id,
      }).create()

      const selectedProducts = [...activeProducts]
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 4) + 1)

      let orderTotal = 0

      for (const product of selectedProducts) {
        const quantity = Math.floor(Math.random() * 3) + 1
        await OrderItemFactory.merge({
          orderId: order.id,
          productId: product.id,
          quantity,
          unitPrice: product.price,
        }).create()

        orderTotal += quantity * product.price
      }

      order.total = orderTotal
      await order.save()
    }
  }
}
