import type { ApiDefinition } from "./api-definition";

export type Path = keyof ApiDefinition;
 
export type Method<P extends Path> = keyof ApiDefinition[P] & string;

 
export type RequestConfig<P extends Path, M extends Method<P>> = {
  params?: ApiDefinition[P][M] extends { params: infer T } ? T : never;
  body?: ApiDefinition[P][M] extends { body: infer T } ? T : never;
};
 
export type ResponseType<P extends Path, M extends Method<P>> =
  ApiDefinition[P][M] extends { response: infer T } ? T : any;