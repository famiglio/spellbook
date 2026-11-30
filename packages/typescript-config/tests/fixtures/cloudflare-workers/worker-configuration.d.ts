interface Env {
  readonly GREETING: string;
}
declare class Response {
  constructor(body: string);
}
interface ExportedHandler<E> {
  fetch(request: unknown, env: E): Response;
}
