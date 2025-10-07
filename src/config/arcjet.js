import arcjet, { shield, detectBot, slidingWindow } from '@arcjet/node';

const aj = arcjet({
  // Get your site key from https://app.arcjet.com and set it as an environment
  // variable rather than hard coding.
  key: process.env.ARCJET_KEY,
  rules: [
    // Shield protects your app from common attacks e.g. SQL injection
    shield({ mode: 'LIVE' }),
    // Create a bot detection rule
    detectBot({
      mode: 'LIVE', // Blocks requests. Use "DRY_RUN" to log only
      // Block all bots except the following
      allow: [
        'CATEGORY:SEARCH_ENGINE', // Google, Bing, etc
      ],
    }),
    slidingWindow({
      mode: 'LIVE',
      interval: '2s',
      max: 5,
    }),
  ],
});

// app.get('/', async (req, res) => {
//   const decision = await aj.protect(req, { requested: 5 }); // Deduct 5 tokens from the bucket
//   console.log('Arcjet decision', decision);

//   if (decision.isDenied()) {
//     if (decision.reason.isRateLimit()) {
//       res.writeHead(429, { 'Content-Type': 'application/json' });
//       res.end(JSON.stringify({ error: 'Too Many Requests' }));
//     } else if (decision.reason.isBot()) {
//       res.writeHead(403, { 'Content-Type': 'application/json' });
//       res.end(JSON.stringify({ error: 'No bots allowed' }));
//     } else {
//       res.writeHead(403, { 'Content-Type': 'application/json' });
//       res.end(JSON.stringify({ error: 'Forbidden' }));
//     }
//   } else if (decision.ip.isHosting()) {
//     // Requests from hosting IPs are likely from bots, so they can usually be
//     // blocked. However, consider your use case - if this is an API endpoint
//     // then hosting IPs might be legitimate.
//     // https://docs.arcjet.com/blueprints/vpn-proxy-detection
//     res.writeHead(403, { 'Content-Type': 'application/json' });
//     res.end(JSON.stringify({ error: 'Forbidden' }));
//   } else {
//     res.writeHead(200, { 'Content-Type': 'application/json' });
//     res.end(JSON.stringify({ message: 'Hello World' }));
//   }
// });

// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`);
// });

export default aj;
