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

    return inertia.render('learning', { message })
  }
}
