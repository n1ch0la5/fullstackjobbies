// Starts the daily sift on GitHub at a fixed time. GitHub's own schedules often start hours
// late; Netlify's scheduled functions run on time. Netlify schedules are in UTC:
// 11:00 UTC = 6am New York in winter (7am in summer).
//
// Needs one environment variable in Netlify (Site configuration → Environment variables):
//   GITHUB_SIFT_TOKEN = a fine-grained GitHub token for this repo only, with
//   "Actions: Read and write" permission. Without it this does nothing and says so in the log.
const REPO = 'n1ch0la5/fullstackjobbies';
const WORKFLOW = 'sift.yml';

export default async () => {
  const token = process.env.GITHUB_SIFT_TOKEN;
  if (!token) {
    console.warn('start-sift: GITHUB_SIFT_TOKEN is not set; the GitHub fallback schedule will run the sift instead.');
    return new Response('no token', { status: 200 });
  }
  const res = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'fullstackjobbies-start-sift',
    },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (res.status !== 204) {
    const text = (await res.text()).slice(0, 300);
    console.error(`start-sift: GitHub said ${res.status}: ${text}`);
    return new Response('failed', { status: 502 });
  }
  console.log('start-sift: sift started');
  return new Response('started', { status: 200 });
};

export const config = { schedule: '0 11 * * *' };
