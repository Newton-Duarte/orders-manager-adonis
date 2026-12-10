import { Form } from '@adonisjs/inertia/react'
import { router, usePage } from '@inertiajs/react'
import { Counter } from '~/components/counter'
import Page from '~/components/page'
import AppLayout from '~/layouts/app'
import type { InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  message: {
    eyebrow: string
    greeting: string
    subtitle: string
    footer: string
  }
  serverTime?: string
  randomNumber?: number
}>

export default function Learning({ message, serverTime, randomNumber }: PageProps) {
  const { props } = usePage()

  return (
    <Page title="Learning" hideTitle>
      <ul>
        <li>appName: {props.appName}</li>
        <li>
          serverTime: {serverTime ?? 'Not loaded yet'}{' '}
          <button type="button" onClick={() => router.reload({ only: ['serverTime'] })}>
            Load
          </button>
        </li>
        <li>
          randomNumber: {randomNumber ?? 'Not loaded yet'}{' '}
          <button type="button" onClick={() => router.reload({ only: ['randomNumber'] })}>
            Load
          </button>
        </li>
      </ul>
      <Counter />
      <p>{message.eyebrow}</p>
      <h1>{message.greeting}</h1>
      <p>{message.subtitle}</p>
      <hr />
      <Form route="learning.greet">
        <label htmlFor="name" style={{ display: 'block' }}>
          Your name
        </label>
        <input type="text" id="name" name="name" />
        <button type="submit">Generate greeting</button>
      </Form>
      <p>{message.footer}</p>
    </Page>
  )
}

Learning.layout = [AppLayout]
