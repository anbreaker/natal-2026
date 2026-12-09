import { isGreetingData } from './is-greeting-data';

const GREETING = {
  messageKey: 'greeting.defaultTitle',
  messages: { en: 'Hi', es: 'Hola', pt: 'Olá' },
};

describe('isGreetingData', () => {
  it('should accept a greeting signed with a name', () => {
    expect(isGreetingData({ ...GREETING, signature: 'Francisco Javier' })).toBe(true);
  });

  it('should reject a signature that is not text', () => {
    expect(isGreetingData({ ...GREETING, signature: 42 })).toBe(false);
  });
});
