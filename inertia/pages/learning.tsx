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
}>

export default function Learning({ message }: PageProps) {
  return (
    <Page title="Learning" hideTitle>
      <p>{message.eyebrow}</p>
      <h1>{message.greeting}</h1>
      <p>{message.subtitle}</p>
      <hr />
      <p>{message.footer}</p>
    </Page>
  )
}

Learning.layout = [AppLayout]
