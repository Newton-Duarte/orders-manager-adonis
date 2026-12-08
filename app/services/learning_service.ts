import config from '@adonisjs/core/services/config'

export class LearningService {
  greet(name?: string) {
    const prefix = config.get<string>('learning.prefix', 'Hello')
    const defaultName = config.get<string>('learning.defaultName', 'Learner')
    const resolvedName = name?.trim() || defaultName

    return {
      eyebrow: 'Learning page',
      greeting: `${prefix}, ${resolvedName}!`,
      subtitle: config.get<string>('learning.subtitle'),
      footer: config.get<string>('learning.footer'),
    }
  }
}
