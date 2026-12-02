<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Autenticación y permisos del catálogo

Con PostgreSQL y la carga inicial listos, configura `JWT_SECRET` en el entorno del backend o en el `.env` de la raíz. Debe ser un secreto aleatorio de al menos 32 bytes. El valor de ejemplo del repositorio es un marcador y el backend lo rechaza. Puedes generar uno con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. `JWT_EXPIRES_IN` admite segundos o sufijos `s`, `m`, `h` y `d`. Su valor predeterminado es `1h`.

Envía `POST /auth/login` con `Content-Type: application/json` y un cuerpo como `{"username":"manager@prueba.local","password":"Manager123!"}`. La respuesta es `200 OK` con `{ "accessToken": "..." }`. Envía el token con `Authorization: Bearer <accessToken>` en las consultas protegidas.

| Método y ruta | Roles |
| --- | --- |
| `GET /products` | `ADMIN`, `MANAGER` |
| `GET /products/:id` | `ADMIN`, `MANAGER` |
| `GET /categories` | `ADMIN`, `MANAGER` |
| `GET /categories/:categoryCode/subcategories` | `ADMIN`, `MANAGER` |

Los guards se aplican desde el backend. `@Roles` declara qué roles pueden acceder a una ruta. Las rutas protegidas sin ese decorador quedan reservadas al administrador, y el manager solo puede acceder mediante `GET` o `HEAD`. El CRUD de productos corresponde a la HU-02. Sus permisos de escritura se comprueban con rutas exclusivas de prueba. Un token ausente, inválido o vencido produce `401`. Un usuario autenticado sin permiso recibe `403`.

### Desviaciones del enunciado

| Decisión del backend | Justificación |
| --- | --- |
| Login por `POST` con credenciales en JSON | Mantiene las contraseñas fuera de las URL, historiales y registros de acceso que guardan la ruta completa. |
| HS256 con secreto privado del servidor | El cliente recibe el token firmado. El secreto queda bajo control de la API y el encabezado `X-Jwt-Secret` carece de efecto. |
| Tokens con una expiración configurable | Limita el tiempo durante el cual se puede usar un token comprometido. El rol se fija al emitir el token y el cliente descarta el token al cerrar sesión. |
| `Authorization: Bearer` para peticiones protegidas | Unifica el transporte del token y permite validarlo mediante Passport con independencia del cuerpo. |
| Un mismo `401` para un usuario inexistente y una contraseña incorrecta | Evita revelar qué nombres de usuario están registrados. bcrypt compara la contraseña con el hash almacenado. |
| CORS y almacenamiento de sesión en el navegador quedan para la integración con el frontend | El backend conserva su configuración de origen y el acceso al catálogo se decide mediante los guards. |

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
