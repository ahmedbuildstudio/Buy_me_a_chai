# Pause and Resume Plan

## Current state
- User schema extended with creator fields.
- Signup API endpoint created at `src/app/api/creator-signup/route.js`.
- Remaining work:
  - Wire `components/signup.jsx` to the signup API and user session.
  - Update `components/dashboard.jsx` to render creator profile data from the session.
  - Add a dashboard save/settings endpoint for creator page persistence.

## Resume steps
1. Inspect `components/signup.jsx` and refactor it into a client component with React state and fetch calls to `/api/creator-signup`.
2. Ensure the signup flow saves `username`, `displayName`, `bio`, `profileImage`, and `coverImage` to the authenticated user.
3. Update `src/app/api/auth/[...nextauth]/route.js` and session callback if needed to include `username`, `pageSlug`, `displayName`, and onboarding status.
4. Refactor `components/dashboard.jsx` to read from `useSession()` and render dynamic greeting, redirect link, and profile data.
5. Build a dashboard settings API endpoint to save creator page updates after onboarding.
6. Test the flow end-to-end: signup, session, dashboard personalization, and save updates.

## Notes
- Authentication redirection already points to `/dashboard`.
- The signup page currently uses static placeholder values and client-side DOM scripts only.
- The dashboard needs session-backed dynamic data rather than hardcoded sample values.
