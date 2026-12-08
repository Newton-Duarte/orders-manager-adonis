# Topic — Framework Foundations

## Study objectives

By the end of this stage, you should understand:
- The purpose of the major application directories.
- How AdonisJS starts and configures the application.
- How routing, controllers and middleware work together.
- What the HTTP context provides.
- How environment variables and configuration files are organized.
- The purpose of service providers and the IoC container.
- How Ace CLI helps with development.

## 1. Core Packages

### `@adonisjs/core`

Integrates several underlying framework packages. It doesn't necessarily implement all the functionality it exposes.
The foundational package of AdonisJS framework. It provides the application lifecycle, IoC Container, HTTP stack, and the Ace CLI.
Application lifecycle: Manages booting, running, and shutting down the application along with service providers.
IoC Container & Dependency Injection: Resolves and manages class/method dependencies automatically to keep code modular and testable.
HTTP stack: Handles routing, middleware, request/response lifecycles, and error handling.
Ace CLI: Powers command-line tasks and tooling across your project.

### `@adonisjs/http-server`

The foundational HTTP server package of AdonisJS framework. It's responsible for managing the entire incoming HTTP request and response lifecycle. Handles HTTP requests and cookies, but session management is primarily the responsibility of @adonisjs/session.
Rather than relying on a third-party server framework like Express or Fastify, AdonisJS uses this first-party package as its core web layer.
Core responsibilities: Server orchestration, HTTP context, Routing System, Middleware Pipeline, Global Exception Handling.

### `@adonisjs/lucid`

The official SQL ORM and database library for AdonisJS. It uses the Active Record pattern and built on top of Knex to handles queries, models, and schema migrations.
Key features: Active Record Models, Query Building & Advanced SQL, Migrations & Seeders, Typed Schema Generation, Multi-Database Support.

### `@adonisjs/session`

Manages user sessions in AdonisJS applications so your server can persist state across independent HTTP requests using a unique session identifier.
Key features: Persist state across requests, Authentication support, Flash messages, Multiple storage backends.

### `@adonisjs/shield`

Provides a unified security layer via HTTP headers and middleware that protects server-rendered AdonisJS web applications from common web attacks. Provides security mechanisms that mitigate certain attacks, but does not automatically prevent every form of XSS or injection.
Key protections: CSRF, XSS and script injection defenses, Content sniffing and framing controls.

### `@adonisjs/static`

The official middleware for AdonisJS that serves static files (such as images, CSS, JavaScript, and fonts) directly from a designated directory without needing to define individual route handlers.
Key features: Direct file serving, Bypasses the Router, HTTP caching & performance, Security Controls.

### `@adonisjs/inertia`

The official adapter that lets you build single-page applications using frontend frameworks like React or Vue while keeping AdonisJs routing, controllers, and server-side data flow. Provides the frontend integration. End-to-end type safety also depends on the framework's type-generation mechanisms and how you use them.
Key benefits: No separate API needed, Server-first routing & data, Less client-side boilerplate, End-to-end type safety.

### `@adonisjs/auth`

Adonisjs uses `@adonisjs/auth` package to handle authentication. During setup, an auth middleware is added to the application's middleware 
stack. This middleware runs on every request and creates an instance of the Authenticator class, which it attaches to `ctx.auth`. Initializing the authenticator and requiring authentication are distinct responsibilities.

### `@tuyau/core`

The core package in the Tuyau ecosystem that provides backend integration and an end-to-end type-safe HTTP client for consuming AdonisJS APIs. Useful for typed HTTP communication. We don't necessarily need to use it for every Inertia page.

### `@vinejs/vine`

A fast, schema-based data validation library for Node.js backend applications, built primarily to validate incoming HTTP request bodies, JSON payloads, and HTML from data.
Key purposes: Request & form validation, High performance, Type safety & inference, Custom rules & error formatting.

## 2. The purpose of the major application directories

- `app` is where models, controllers, middlewares, exceptions handlers, validators and transforms lives.
- `config` is where we see and change the configuration of the app, auth, database and other parts of application.
- `database` is where the `migrations` folder lives, and the`schema.ts` file which is generated automatically based on our tables.
- `inertia` is where the React application lives with some `inertia` package configurations.
- `start` is where the `routes.ts` file lives with the application routes pointing to `controller` methods and inertia pages, and also have env service, middleware registrations and validator.
- `tests` is where the `bootstrap.ts` file with the testing tooling configuration lives, and we also can create folders like `unit`, `integration`, `browser` to create specific tests.

## 3. How AdonisJS starts and configures the application

It uses `bin/server.ts` file as the entrypoint, and boots it with the `#start/env` to read env variables. I also think it uses `adonisrc.ts` file with the `config` and `start` folder to read configuration, register modules, services, etc.

In AdonisJS, Ignitor `is the bootstrapper that initializes, wires up, and starts your application in a specific runtime environment` (such as an HTTP web server, Ace CLI, or test runner).

What Ignitor Does Step-by-Step in `bin/server.ts`:

1. Creates the `Application` Instance (`new Ignitor(...)`). It takes `APP_ROOT` (so the framework knows where your project files live) and an `IMPORTER` function (so AdonisJS can dynamically import TypeScript/JavaScript files within your project's module context).
2. Exposes Pre-Boot Hooks (`.tap((app) => ...)`). Before the app finishes booting, .tap() gives you direct access to the `Application` instance to register lifecycle hooks and process listeners:
	• Validates Environment Variables: `app.booting()` imports `#start/env` early so environment validation fails fast before providers or servers start.
	• Registers Graceful Shutdown: `app.listen('SIGTERM', ...)` ensures the application cleanly closes database connections and finishes active requests when terminated.
3. Selects the Runtime Mode (`.httpServer()`). Because AdonisJS apps can run in different modes (`bin/server.ts` for HTTP, `bin/console.ts` for Ace commands, `bin/test.ts` for tests), calling `.httpServer()` tells Ignitor to prepare the HTTP server pipeline rather than CLI or test runners.
4. Boots & Starts Listening (`.start()`). Under the hood, `.start()` runs the full boot sequence:
	• Loads `adonisrc.ts` and `config/*.ts` files.
	• Registers and boots all service providers.
	• Executes preload files (`start/routes.ts`, `start/kernel.ts`) to compile routes and register middleware.
	• Binds the HTTP server to the configured `HOST` and `PORT` to begin accepting requests.
5. Handles Startup Crashes (`.catch(...)`). If anything fails during boot (such as a missing `.env` variable or syntax error in a route file), it sets a non-zero exit code and formats the stack trace cleanly using `prettyPrintError`.

## 4. How routing, controllers and middleware work together.

Adonis has the routes at `start/routes.ts` file, it uses `router` service from `@adonisjs/core` to create them. The routes are created with the Method chaining (Fluent Interface) design pattern, which allows us to use more methods, like `on`, `use`, and HTTP methods. We can attach middlewares that'll be executed before the request hits the controller.

| Component | Responsibility |
| :--- | :--- |
| Router | Match requests and associate them with handlers and middleware. |
| Middleware | Handle cross-cutting request concerns such as authentication, logging and security. |
| Controller | Handle the application-level HTTP operation and coordinate the response. |
| Service | Execute business logic that benefits from being independent of HTTP. |
| Model | Represent and interact with persistent domain data. |

## 5. What the HTTP context provides.

The HTTP context provides access to the request, response, route information, container resolver, and logger instances. The HttpContext class serves as the central hub for request-specific data and services.

## 6. How environment variables and configuration files are organized.

The environment variables are organized in dot files (`.env`, `.env.test`, etc). Adonis has a service/wrapper called `Env` from `@adonisjs/core/env`, and it has a `create` static method which is used in the `start/env.ts` to create and validate the env variables. The `bin/server.ts` file imports the `env.ts` when the application boots.

The configuration files lives on `config/` folder, and contains files that defines application's runtime settings and behavior, like `config/app.ts`, `config/database.ts`, etc. Each file in `config/` typically uses a `defineConfig` helper exported by its corresponding AdonisJS package to configure drivers, connections, and defaults. In Edge templates, configurations values are accessed via the global `config()` helper (e.g., `config('app.appUrl')`).

The `adonisrc.ts` file at the project root configures the AdonisJS framework itself rather than your business logic. It tells AdonisJS which services providers and preload files (`start/routes.ts`, `start/kernel.ts`, etc) to load at boot. Which Ace CLI commands are registered. Where core directories (like `config` or `tests`) are located if you customize the default folder structure.

## 7. The purpose of service providers and the IoC container.

The IoC (Inversion of Control) container manages object creation and dependency injection, while service providers are lifecycle classes that wire packages and services into the application at startup and shutdown.

The IoC container acts as a central factory and registry for your classes and dependencies. By decorating a class with `@inject()`, AdonisJS inspects constructor or method type hints and recursively resolves the entire dependency tree automatically (commonly used in controllers, middleware, event listeners, and Ace commands).

Service providers are plain TypeScript classes (stored in `providers/` and registered in `adonisrc.ts`) that hook into specific stages of your application's lifecycle. They're the entry point used by both your app and external AdonisJS packages to initialize state before requests are served.

## 8. How Ace CLI helps with development.

Ace is AdonisJS's built-in command-line framework (`node ace`) that automates repetitive workflows, manages the development lifecycle, and lets you build project-specific CLI scripts. Ace eliminates boilerplate by generating files that automatically follow AdonisJS conventions and place themselves in the right directories (configured in `adonisrc.ts`).
Ace is not just a code generator. It is a command-line interface to your application and its ecosystem.

Examples: `node ace make:controller`, `node ace make:model`, `node ace make:middleware`, `node ace make:validator`.

Tips: 
- Forcing Singular Controllers: By default, Ace will pluralize the name, you can use `--singular` flag to keep the name in singular.
- Scaffolding Methods: Adding `--resource` generates standard CRUD methods (`index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), while `--api` omits `create` and `edit`. You can also pass specific method names directly: `node ace make:controller posts index show`.
- Pre-filling Validators: By default `node ace make:validator post` creates an empty file. Adding `--resource` pre-populates `createPostValidator` and `updatePostValidator` exports.
- Auto-detecting Migrations: `node ace make:migration` uses the prefix of your migration name to scaffold the schema block automatically. Names starting with `create_` generate `this.schema.createTable(...)`, while `add_`, `alter_`, or `modify_` generate `this.schema.alterTable(...)`.
- Overwriting Files: If a file already exists, Ace skips it unless you pass `--force` `(-f)`.

Example: `node ace make:controller session --singular` // Creates: app/controllers/session_controller.ts (SessionController)

Ace manages your local development environment with built-in file watching and Hot Module Replacement (HMR). Running `node ace serve --hmr` (or `--watch`) reloads your application on code changes and automatically restarts when you edit `.env` files.

Ace handles schema evolution and test data without leaving the terminal. Commands like `node ace migration:run`, `node ace migration:rollback`, and `node ace db:seed` keep database schemas and dummy data synchronized across your team.

Ace includes an interactive Node shell pre-wired with your application context. You can run `node ace repl`, call built-in helpers like `loadModels()`, and test Lucid ORM queries or services live without creating temporary routes or controllers.

Ace also gives you visibility to your app's state and runs your test suite cleanly.

You can build your own CLI tools inside your project using `node ace make:command`.

## Foundation knowledge review

### Question 1
What is AdonisJS, and how does it differ from Express?
Answer: AdonisJS is a Node.js opinionated framework. It differs from Express by being opinionated. There are already a structure like controllers, middlewares, models, migrations, DI, env variables, etc. Express is a micro framework that you can build things for yourself, but it can be a problem if you or your team doesn't know much how to do it. AdonisJS has the most parts covered, so you just need to understand how it works and follow the patterns, but also, you need to know what's happening behind the scenes, because if you don't know, it'll look like "magic".

### Question 2
What responsibilities belong to the router, controller and middleware?
Answer: The router responsibilities are: define route name, the request type (GET, POST, PUT, PATCH, DELETE), the controller and method that'll handle the request, the middleware to run before the request reaches the controller, and could be more things that I currently don't know. The controller has the HttpContext, so it can access the request, headers, and other useful information, it can instantiate services and return responses or ask Inertia to render a page. The middleware is code that runs before the controller. For example an auth middleware can check if the request is authenticated, and if not block the access to it, by throwing an exception.

### Question 3
What is HttpContext, and why is it useful?
Answer: HttpContext provides access to the request, response, route information, container resolve, etc. It's useful because it serves as a central hub for request-specific data and services.

### Question 4
What is the purpose of adonisrc.ts?
Answer: The purpose of `adonisrc.ts` is to configure the application before the boot. We can pass flags, commands, providers, preloads, hooks and other useful things to our application. For example, before the app runs, adonis preloads the `#start/routes` file to register the routes.

### Question 5
What is the difference between an environment variable and an application configuration value?
Answer: An environment variable is installation-specific values, like database password, host, etc. An application configuration value is a value that can be used in the runtime by the application, like a database connection settings. Environment variables can used in application configuration.


|Category|Responsibility|Example|
| :--- | :--- | :--- |
|Environment variables|Installation-specific external values|Database password|
|Configuration files|Application and package runtime configuration|Database connection settings|
|adonisrc.ts|Framework assembly and lifecycle configuration|Registered providers|
|Business settings|Operational behavior managed by the application|Queue reset mode|

### Question 6
What is the purpose of the IoC container and service providers?
Answer: The purpose of IoC container and service providers are to manage object creation and dependency injection. The IoC acts like a central factory and registry for classes and dependencies. Service providers are TypeScript classes that hook into specific stages of the application's lifecycle. They're stored in `providers/` and registered in `adonisrc.ts`.

|Concept|Meaning|
| :--- | :--- |
|Inversion of Control|Delegating responsibility for controlling certain application operations to another mechanism.|
|Dependency Injection|Providing an object's dependencies externally instead of creating them internally.|
|IoC container|A mechanism that resolves dependencies and constructs objects.|

### Question 7
How does AdonisJS render a React page through Inertia?
Answer: We can ask the router to render a React page through Inertia. For example `router.on('/dashboard').renderInertia('dashboard', {}).as('dashboard')`, is registering a route `/dashboard` that'll be rendered through Inertia in a React page named `dashboard.tsx`. When a user visits the URL directly, `InertiaMiddleware` injects the `inertia` helper onto `HttpContext`. AdonisJS renders a root Edge HTML shell `inertia_layout.edge`. Subsequent SPA visits by the user clicking in a inertia `<Link>` or `<Form>` submits, inertia intercepts the navigation and makes an `XHR/fetch` request with an `X-Inertia: true` header. AdonisJS detects this header and returns only a JSON payload with the new component name and props, swapping the React view seamlessly without a full browser reload.

### Question 8
What happens when an unauthenticated user accesses a protected route?
Answer: When an unauthenticated user accesses a protected route in `AdonisJS`, the `auth` middleware throws an `E_UNAUTHORIZED_ACCESS` exception, which the framework automatically converts into an HTTP response. The route handler or controller method never runs. Instead, the response depends on the type of request. If the user is accessing a protected page via browser, he's automatically redirected to the login page (configured via `redirectTo = '/login'` inside `app/middleware/auth_middleware.ts`). The intended URL is saved for standard `GET` requests. After they log in, calling `response.redirect().toIntended('/dashboard')` sends them straight back to that requested page instead of a generic fallback. For API / JSON requests, it returns a `401 Unauthorized` status with a JSON array of error objects.
