---
name: add-endpoint
description: Add a new REST endpoint to the Smart Drive server following project patterns. Use when adding or changing an API route.
---

# Adding an Endpoint

1. Add the logic to the relevant service first, not the controller.
   The service receives clean typed values (numbers, strings), never raw
   HTTP input.
2. Validate input in the service and throw Nest exceptions
   (BadRequestException, NotFoundException) with English messages.
3. Add the route in the controller: translate HTTP to typed values
   (for example Number(id) from @Param), call the service, return its result.
4. Register new services in the module providers. Do not register
   controllers or services again in AppModule.
5. If the schema changes: edit prisma/schema.prisma, run
   npx prisma migrate dev, then npx prisma generate.
6. Test the endpoint end to end and check server logs before committing.
7. Commit with a verb-first message after checking git status.