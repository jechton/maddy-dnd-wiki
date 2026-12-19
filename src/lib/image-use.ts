// Does this page text show image `id`? "/img/1" must not match "/img/12".
// The database check in db/index.ts (imageVisibleTo) applies the same rule in SQL.
export const usesImage = (body: string, id: number) => new RegExp(`/img/${id}(?!\\d)`).test(body);
