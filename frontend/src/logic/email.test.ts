import { expect, it } from 'vitest';
import { suggestEmail } from './email';

it('corrects common domain typos', () => {
  expect(suggestEmail('sam@gamil.com')).toBe('sam@gmail.com');
  expect(suggestEmail(' sam@GAMAIL.com ')).toBe('sam@gmail.com');
  expect(suggestEmail('sam@hotmial.com')).toBe('sam@hotmail.com');
});

it('leaves other addresses alone', () => {
  for (const email of ['sam@gmail.com', 'sam@mail.com', 'sam@ymail.com', 'sam@', 'gamil.com', 'a@b@gamil.com']) {
    expect(suggestEmail(email)).toBeNull();
  }
});
