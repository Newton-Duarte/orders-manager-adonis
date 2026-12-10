import { usePage } from '@inertiajs/react'
import AppLayout from '~/layouts/app'

export default function About() {
  const { props } = usePage()
  return <div>appName: {props.appName}</div>
}

About.layout = [AppLayout]
