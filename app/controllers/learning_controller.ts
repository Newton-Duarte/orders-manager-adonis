import { LearningService } from '#services/learning_service'
import { inject } from '@adonisjs/core/container'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class LearningController {
  constructor(protected service: LearningService) {}

  async index({ request, inertia }: HttpContext) {
    // const allQs = request.qs()
    const name = request.input('name')
    // return response.json({ message: 'Hello, AdonisJS! (from controller)', qs: allQs })

    const message = this.service.greet(name)
    const serverTime = inertia.optional(() => new Date().toLocaleTimeString())
    const randomNumber = inertia.optional(() => Math.floor(Math.random() * 1000))

    return inertia.render('learning', {
      message,
      serverTime,
      randomNumber,
    })
  }

  async greet({ request, response }: HttpContext) {
    const name = request.input('name')
    response.redirect().withQs({ name }).toRoute('learning.index')
  }
}
