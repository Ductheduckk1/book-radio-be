import morgan from 'morgan';

morgan.token('user', (req) => {
  if (req.user) return req.user.username || req.user.email;
  return 'Anonymous';
});

morgan.format('custom', (tokens, req, res) => {
  const frm = ':remote-addr :user :method :url :status - :response-time ms';
  const fn = morgan.compile(frm);
  return fn(tokens, req, res);
});

export function useMorgan(logger: any) {
  return morgan('custom', {
    stream: logger,
  });
}
