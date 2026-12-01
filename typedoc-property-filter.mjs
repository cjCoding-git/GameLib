import { Converter } from 'typedoc';
export function load(app) {
  app.converter.on(Converter.EVENT_CREATE_DECLARATION, (context, reflection) => {
    if (reflection.name.startsWith('_')) {
      context.project.removeReflection(reflection);
    }
  });
}
