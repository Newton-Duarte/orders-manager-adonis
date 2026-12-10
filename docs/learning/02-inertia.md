# Topic — Inertia

## Study objectives
By the end of this stage, you should understand the following concepts:

- Concept	What to investigate
- Inertia protocol	How the browser and server communicate
- Initial page visit	HTML shell, initial page object and React mounting
- Subsequent visits	Inertia headers and JSON responses
- Routing	Server-side route ownership
- Page props	Controller-provided data
- Shared props	Data available across multiple pages
- Persistent layouts	Preserving layout instances and state
- Navigation	Link and programmatic visits
- Forms	useForm, submissions and processing state
- Redirects	Server-controlled navigation after mutations
- State preservation	React state, scroll and component lifecycle
- Partial reloads	Requesting only selected page props
- Type safety	How AdonisJS and Inertia connect backend and frontend types

## 1. What is it?

Explain the concept in my own words.
Inertia is a package that's a bridge between the backend and frontend. Inertia is not a framework, is a approach to build classic server-driven web apps. It allows us to create fully client-side-rendered single-page apps without the complexity of modern SPAs.

## 2. Why does AdonisJS use it?

AdonisJS uses it to eliminate the need for client-side routing or complex state management libraries.

## 3. How does it work?

Inertia acts as a bridge between AdonisJS and frontend frameworks like React and Vue. We can render Inertia pages on the controllers instead of returning HTML or JSON.

## 4. Practical example

```ts
// start/routes.ts
router.get('/learning', [controllers.Learning, 'index']).use(middleware.auth())

// app/controllers/learning_controller.ts
import { LearningService } from '#services/learning_service'
import { inject } from '@adonisjs/core/container'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class LearningController {
  constructor(protected service: LearningService) {}

  async index({ request, inertia }: HttpContext) {
    const name = request.input('name')

    const message = this.service.greet(name)

    return inertia.render('learning', {
      message,
      serverTime,
      randomNumber,
    })
  }
}

// inertia/pages/learning.tsx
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
```

## Knowledge review — Stage 02 - Inertia

### Question 1
What problem does Inertia solve, and how does it differ from a traditional React SPA?
Answer: I think it's solving a traditional communication problem/overhead between backend <> frontend by instead of rendering the views as templates, the view returns javascript page components, allowing we to build entire frontend using React or Vue.
Follow-up: Inertia primarily eliminates the need to maintain a separate client-side routing and page-level data-fetching architecture. It doesn't eliminate the need for client-side state management in general. You could still use Zustand, Context, TanStack Query or other libraries when they solve a concrete problem. Another nuance: the server doesn't normally return the JavaScript component itself. It returns a page object containing the component's name and its props, and the frontend resolves the corresponding component from the application's JavaScript modules.

### Question 2
What is the difference between the initial page visit and subsequent Inertia visits?
Answer: The initial page visit is a regular full-page browser request, with no Inertia headers, the server returns an HTML document from `inertia_layout.edge`, while subsequent visits are XHR requests with the `X-Inertia` header that return JSON, and Inertia swaps the page component without a full-page reload.

### Question 3
How does Inertia resolve which React component to render?
Answer: `app.tsx` uses `resolvePageComponent` helper from `@adonisjs/inertia/helpers` which imports all page components (`.tsx`) from `inertia/pages`. We tell inertia to render the component name in Adonis router. Subsequent navigation make GET requests and the controller return a JSON with a `component` property pointing to the correct page component.
Follow-up: The component name is effectively the connection between your backend controller and frontend page resolver. One thing to remember is that the page resolver may use lazy module imports rather than eagerly importing every page into the initial JavaScript bundle. Inspect the import.meta.glob() configuration in your starter kit to see which behavior it uses.

### Question 4
What is the difference between page props and shared props?
Answer: Page props are props for a specific page, we declare the contract in the page component, while shared props are props shared between all pages that is merged with the page props.
Follow-up: Shared props should generally contain small pieces of information that are genuinely useful across the application. Also, anything delivered as an Inertia prop is accessible to the browser. Hiding a value in the React interface does not make it private.

### Question 5
What is a persistent layout, and what happens to its React state during navigation?
Answer: Persistent layout is a component that wraps another component, generally a page, and this layout component renders for the first time and don't re-render like a normal component, so state stays the same and don't reset during navigation, only the content wrapped inside it re-renders. We use it for example for an app layout having a sidebar and header.
Follow-up: A persistent layout can re-render. What makes it persistent is that its component instance can remain mounted across Inertia page visits. Re-rendering and remounting are different things. For example, if your sidebar contains the authenticated employee's name and that employee updates their profile, the layout should be able to re-render with the updated information. A persistent layout is a layout component that remains mounted across compatible Inertia page navigations. It can still re-render when its props or state change, but its local React state is preserved because the component is not unmounted and recreated.

Persistence does not mean freezing the component.
|Behavior|Persistent layout|
| :-- | :-- |
|Can re-render when props change|Yes|
|Can re-render when its state changes|Yes|
|Remains mounted across compatible page visits|Yes|
|Preserves its local state while mounted|Yes|
|Survives a full browser refresh|No|

### Question 6
What happens from the moment useForm.post() is called until the updated page is rendered?
Answer: When a useForm.post() happens, a HTTP POST request is made and hits the router endpoint controller method, the controller then executes the logic and can respond it with a redirect to a route.
Follow-up:

1. React form submission
`form.post('/learning')` initiates an Inertia visit using the POST method.
2.Processing state
Inertia updates the form's processing state while the request is underway.
3. Backend execution
AdonisJS executes middleware, the controller and any required business logic.
4. Redirect response
The controller redirects to an appropriate GET route.
5. Follow-up GET request
The browser's HTTP machinery follows the redirect using the appropriate method.
6. Updated page object
AdonisJS returns the Inertia page with fresh props.
7. React update
Inertia updates the page and form state and invokes the appropriate lifecycle callbacks.

### Question 7
Why is redirecting after a successful POST request useful?
Answer: A redirect after a successful POST request is useful because it clears out the POST params so the browser knows that the request was successful. If a redirect doesn't occur, the browser thinks that the request wasn't sent, and if you refresh the page (F5) the browser tries to send it again with a confirm prompt. Basically mutation methods (POST, PUT, DELETE) needs to redirect the response to a GET route, because their job is to process an action and hand control back to a GET route so the browser URL, history stack, and refresh behavior stay clean.
Follow-up: That's not quite correct. The browser knows that the request was sent and that it received a response.
The problem with traditional form submissions is that if the current document was obtained through a POST request, refreshing it may require repeating that POST request. The Post/Redirect/Get pattern makes the resulting page a GET resource instead. Finally, Post/Redirect/Get does not guarantee that an operation cannot be submitted twice. Double-clicking, retries and concurrent requests still need appropriate backend safeguards. After a successful mutation, the server redirects the client to a GET route responsible for displaying the resulting application state. This separates mutation handling from page rendering and avoids traditional browser POST resubmission behavior when refreshing the resulting document. It does not, by itself, prevent duplicate submissions.

### Question 8
What is the difference between preserveState and preserveScroll?
Answer: By default, navigating to a `GET` route destroys and re-mounts the React page component, resetting all `useState` hooks, unfocused inputs, and local UI state. `preserveState` tells inertia to update the page's props in place without unmounting the component. `preserveScroll` prevents the browser from resetting the scroll position to the top of the page when navigating or submitting forms.
Follow-up: There is one qualification: preserveState preserves the page component instance when applicable, particularly when visiting the same page component. It cannot magically transfer arbitrary local state between unrelated React components. When filtering the table, we probably want to preserve the search input's focus and local UI state while replacing the products received from the server.

### Question 9
How do partial reloads work, and when would you use them?
Answer: Partial reload optimize network payloads by re-fetching only specific props from the server. Normally, visiting a route re-runs the controller and return every prop defined in `inertia.render()`. When updating the same page component (such as filtering a table), we can ask AdonisJS to compute and send back only the props that actually changed. I'd use it when loading expensive queries in a page. For example in a post/comments page, we load the post by default but the comments could be fetched later if the user want it, or when the user scrolls to the comments section.
Follow-up: Inertia doesn't automatically determine which props changed. The client explicitly requests which props it wants to receive.
More importantly, reducing the response payload and reducing backend computation are two different optimizations. Partial reloads allow the client to explicitly request a subset of the props belonging to the current page component. Inertia merges the returned props with the existing page data. Partial reloads reduce network payloads, but they do not automatically reduce server-side computation. Lazy prop evaluation allows unnecessary computations and database queries to be skipped when their results are not requested.

### Question 10
When would you still prefer a dedicated JSON API or TanStack Query over Inertia?
Answer: Inertia is ideal when AdonisJS backend and React frontend live together as a single web application. However for multiple clients (mobile apps, public apis, third-party integrations) we should prefer a dedicated JSON API.
Follow-up: Even inside an integrated AdonisJS and React application, there are situations where a dedicated JSON endpoint is more appropriate. For example, a TV panel could initially be rendered using Inertia and then establish an SSE connection to receive real-time queue updates.
|Use case|	Preferred starting point|
| :-- | :-- |
|Customer listing|Inertia|
|Product registration|Inertia|
|Order details|Inertia|
|Operational report|Inertia|
|Product autocomplete|JSON endpoint|
|Frequently refreshed independent widget|JSON endpoint or polling|
|Live attendance panel|SSE or WebSocket|
|External fiscal system integration|API|
|Future mobile application|API|

### Question 11
How does your installed starter kit provide type safety between AdonisJS and React?
Answer: AdonisJS runs a page indexer (`indexPages`) and other hooks in `adonisrc.ts` that scans the backend and frontend files during development and outputs shared TypeScript registries inside `.adonisjs/`.
Follow-up: 
